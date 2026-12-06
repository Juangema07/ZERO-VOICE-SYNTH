const profiles = {
  kenji: {
    name: "KENJI-01 / SAMURÁI CIBORG",
    text: "El sistema está activo. Mi voluntad no conoce límites.",
    pitch: 0.94,
    rate: 0.92,
    volume: 1,
    voice: "es_MX-ald-medium"
  },
  takeda: {
    name: "TAKEDA-01 / GUERRERO JAPONÉS",
    text: "La verdadera fuerza nace de la calma y la disciplina.",
    pitch: 1,
    rate: 1,
    volume: 1,
    voice: "es_ES-davefx-medium"
  }
};

(() => {
  const $ = (id) => document.getElementById(id);
  let activeProfile = "kenji";
  let piperModule = null;
  let piperSession = null;
  let piperVoiceId = null;
  let currentAudio = null;
  let latestWavUrl = null;
  let loadingPromise = null;

  const textArea = $("speechText");
  const voiceSelect = $("voiceSelect");
  const status = $("statusMessage");

  function setStatus(message) {
    status.textContent = message;
  }

  function updateLabels() {
    $("pitchValue").textContent = Number($("pitch").value).toFixed(2) + "×";
    $("rateValue").textContent = Number($("rate").value).toFixed(2) + "×";
    $("volumeValue").textContent = Math.round(Number($("volume").value) * 100) + "%";
    $("charCount").textContent = textArea.value.length + " / 1200";
    if (currentAudio) {
      currentAudio.volume = Number($("volume").value);
      currentAudio.playbackRate = Number($("pitch").value) * Number($("rate").value);
    }
  }

  function stopAudio() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio.onended = null;
      currentAudio = null;
    }
  }

  async function getPiperModule() {
    if (piperModule) return piperModule;
    if (!loadingPromise) {
      loadingPromise = import("https://esm.sh/@jtsage/piper-tts-web@1.2.0?external=onnxruntime-web")
        .then((module) => {
          if (!module.TtsSession) {
            throw new Error("No se encontró TtsSession en el módulo Piper.");
          }
          piperModule = module;
          return module;
        })
        .catch((error) => {
          loadingPromise = null;
          throw error;
        });
    }
    return loadingPromise;
  }

  async function loadVoice(voiceId) {
    if (piperSession && piperVoiceId === voiceId && piperSession.ready) {
      piperModule.TtsSession._instance = piperSession;
      return piperSession;
    }

    const module = await getPiperModule();
    setStatus("Preparando Piper TTS y descargando la voz española. La primera carga puede tardar (aprox. 60 MB)…");

    // Piper's browser package uses one active singleton session. Reset it when
    // changing voices so each profile loads its own ONNX model.
    module.TtsSession._instance = null;
    piperSession = new module.TtsSession({
      voiceId,
      fallbackStrategy: "cdn",
      allowLocalModels: true,
      progress: (progress) => {
        if (progress.total > 0) {
          const percent = Math.round((progress.loaded / progress.total) * 100);
          setStatus("Descargando modelo neuronal… " + percent + "%");
        } else {
          setStatus("Descargando modelo neuronal de Piper…");
        }
      },
      logger: (message) => console.info("[ZERO VOICE SYNTH / Piper]", message)
    });
    piperVoiceId = voiceId;
    await piperSession.waitReady;
    if (!piperSession.ready) throw new Error("Piper no pudo inicializar el modelo de voz.");
    return piperSession;
  }

  function applyProfile(key) {
    activeProfile = key;
    const profile = profiles[key];

    document.querySelectorAll(".voice-card").forEach((card) => {
      const selected = card.dataset.profile === key;
      card.classList.toggle("selected", selected);
      card.setAttribute("aria-pressed", String(selected));
      card.querySelector(".select-label").textContent = selected
        ? "● PERFIL SELECCIONADO"
        : "○ SELECCIONAR PERFIL";
    });

    $("activeName").textContent = profile.name;
    textArea.value = profile.text;
    $("pitch").value = profile.pitch;
    $("rate").value = profile.rate;
    $("volume").value = profile.volume;
    voiceSelect.value = profile.voice;
    stopAudio();
    updateLabels();
    setStatus("Perfil " + key.toUpperCase() + " listo. Motor Piper TTS neuronal en español.");
  }

  document.querySelectorAll(".voice-card").forEach((card) => {
    card.addEventListener("click", () => applyProfile(card.dataset.profile));
  });

  ["pitch", "rate", "volume"].forEach((id) => $(id).addEventListener("input", updateLabels));
  textArea.addEventListener("input", updateLabels);

  $("speakBtn").addEventListener("click", async () => {
    const text = textArea.value.trim();
    if (!text) return setStatus("Escribe algo primero para poder generar la voz.");
    if (text.length > 1200) return setStatus("El texto supera el límite de 1200 caracteres.");

    stopAudio();
    $("speakBtn").disabled = true;
    $("downloadBtn").disabled = true;

    try {
      const session = await loadVoice(voiceSelect.value);
      setStatus("Sintetizando en español con Piper…");
      const wavBlob = await session.predict(text);
      if (!(wavBlob instanceof Blob) || wavBlob.size < 44) {
        throw new Error("Piper no devolvió un archivo WAV válido.");
      }

      if (latestWavUrl) URL.revokeObjectURL(latestWavUrl);
      latestWavUrl = URL.createObjectURL(wavBlob);
      $("downloadBtn").disabled = false;

      currentAudio = new Audio(latestWavUrl);
      currentAudio.volume = Number($("volume").value);
      currentAudio.playbackRate = Number($("pitch").value) * Number($("rate").value);
      currentAudio.onended = () => {
        currentAudio = null;
        setStatus("Audio listo. Puedes escucharlo de nuevo o descargarlo en WAV.");
      };
      try {
        await currentAudio.play();
        setStatus("Voz neuronal generada con Piper · " + voiceSelect.selectedOptions[0].text + ". WAV disponible.");
      } catch (playError) {
        setStatus("El WAV se generó correctamente, pero el navegador bloqueó la reproducción automática. Puedes descargarlo.");
      }
    } catch (error) {
      console.error("[ZERO VOICE SYNTH] Piper error:", error);
      setStatus("No se pudo generar el audio neuronal: " + (error?.message || "error desconocido"));
    } finally {
      $("speakBtn").disabled = false;
    }
  });

  $("stopBtn").addEventListener("click", () => {
    stopAudio();
    setStatus("Reproducción detenida.");
  });

  $("resetBtn").addEventListener("click", () => applyProfile(activeProfile));

  $("downloadBtn").addEventListener("click", () => {
    if (!latestWavUrl) return;
    const link = document.createElement("a");
    link.href = latestWavUrl;
    link.download = "ZERO-" + activeProfile.toUpperCase() + "-" + Date.now() + ".wav";
    document.body.appendChild(link);
    link.click();
    link.remove();
  });

  updateLabels();
  console.info("[ZERO VOICE SYNTH] Piper neural TTS ready.");
})();
