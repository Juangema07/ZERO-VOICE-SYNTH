import { KokoroTTS } from "https://esm.sh/kokoro-js@1.2.1";

(() => {
  const profiles = {
    kenji: { name: "KENJI-01 / SAMURÁI CIBORG", text: "El sistema está activo. Mi voluntad no conoce límites.", pitch: 0.88, rate: 0.92, volume: 1, voice: "em_santa" },
    takeda: { name: "TAKEDA-01 / GUERRERO JAPONÉS", text: "La verdadera fuerza nace de la calma y la disciplina.", pitch: 1, rate: 0.96, volume: 1, voice: "em_alex" }
  };
  const $ = (id) => document.getElementById(id);
  let tts = null;
  let loading = null;
  let activeProfile = "kenji";
  let audioContext = null;
  let currentSource = null;
  let currentGain = null;
  const textArea = $("speechText");
  const voiceSelect = $("voiceSelect");
  const status = $("statusMessage");

  function setStatus(message) { status.textContent = message; }
  function updateLabels() {
    $("pitchValue").textContent = Number($("pitch").value).toFixed(2) + "×";
    $("rateValue").textContent = Number($("rate").value).toFixed(2) + "×";
    $("volumeValue").textContent = Math.round(Number($("volume").value) * 100) + "%";
    $("charCount").textContent = textArea.value.length + " / 1200";
  }
  function stopAudio() {
    if (currentSource) {
      try { currentSource.stop(); } catch (_) {}
      currentSource = null;
    }
  }
  async function loadEngine() {
    if (tts) return tts;
    if (loading) return loading;
    loading = (async () => {
      $("speakBtn").disabled = true;
      setStatus("Descargando el motor neuronal Kokoro por primera vez… Puede ocupar bastante espacio; no cierres esta pestaña.");
      try {
        tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
          dtype: "q8",
          device: "wasm"
        });
        setStatus("Motor Kokoro listo. La voz se genera localmente en tu dispositivo.");
        return tts;
      } catch (error) {
        tts = null;
        setStatus("No se pudo cargar Kokoro. Comprueba tu conexión y vuelve a intentarlo. Detalle: " + (error?.message || "error de carga"));
        throw error;
      } finally {
        loading = null;
        $("speakBtn").disabled = false;
      }
    })();
    return loading;
  }
  function applyProfile(key) {
    activeProfile = key;
    const p = profiles[key];
    document.querySelectorAll(".voice-card").forEach(card => {
      const selected = card.dataset.profile === key;
      card.classList.toggle("selected", selected);
      card.setAttribute("aria-pressed", String(selected));
      card.querySelector(".select-label").textContent = selected ? "● PERFIL SELECCIONADO" : "○ SELECCIONAR PERFIL";
    });
    $("activeName").textContent = p.name;
    textArea.value = p.text;
    $("pitch").value = p.pitch;
    $("rate").value = p.rate;
    $("volume").value = p.volume;
    voiceSelect.value = p.voice;
    stopAudio();
    updateLabels();
    setStatus("Perfil " + key.toUpperCase() + " cargado. Pulsa Generar voz para usar el motor neuronal.");
  }
  document.querySelectorAll(".voice-card").forEach(card => card.addEventListener("click", () => applyProfile(card.dataset.profile)));
  ["pitch", "rate", "volume"].forEach(id => $(id).addEventListener("input", updateLabels));
  textArea.addEventListener("input", updateLabels);

  $("speakBtn").addEventListener("click", async () => {
    const text = textArea.value.trim();
    if (!text) return setStatus("Escribe algo primero para poder generar la voz.");
    if (text.length > 1200) return setStatus("El texto supera el límite de 1200 caracteres.");
    stopAudio();
    try {
      const engine = await loadEngine();
      setStatus("Generando voz neuronal… La primera generación puede tardar un poco.");
      const result = await engine.generate(text, { voice: voiceSelect.value, speed: Number($("rate").value) });
      const samples = result.audio;
      const sampleRate = result.sampling_rate || 24000;
      if (!samples || !samples.length) throw new Error("El motor no devolvió audio.");
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error("Tu navegador no admite reproducción de audio avanzada.");
      if (!audioContext) audioContext = new AudioContextClass();
      if (audioContext.state === "suspended") await audioContext.resume();
      const buffer = audioContext.createBuffer(1, samples.length, sampleRate);
      buffer.copyToChannel(Float32Array.from(samples), 0);
      currentSource = audioContext.createBufferSource();
      currentGain = audioContext.createGain();
      currentSource.buffer = buffer;
      currentSource.playbackRate.value = Number($("pitch").value);
      currentGain.gain.value = Number($("volume").value);
      currentSource.connect(currentGain);
      currentGain.connect(audioContext.destination);
      currentSource.onended = () => {
        currentSource = null;
        setStatus("Reproducción finalizada. Audio generado con Kokoro.");
      };
      currentSource.start();
      setStatus("Reproduciendo " + activeProfile.toUpperCase() + " · voz " + voiceSelect.selectedOptions[0].text + ".");
    } catch (error) {
      setStatus("No se pudo generar el audio: " + (error?.message || "error desconocido") + ". Intenta de nuevo.");
    }
  });
  $("stopBtn").addEventListener("click", () => {
    stopAudio();
    setStatus("Reproducción detenida.");
  });
  $("resetBtn").addEventListener("click", () => applyProfile(activeProfile));
  $("volume").addEventListener("input", () => {
    if (currentGain) currentGain.gain.value = Number($("volume").value);
  });
  $("pitch").addEventListener("input", () => {
    if (currentSource) currentSource.playbackRate.value = Number($("pitch").value);
  });
  updateLabels();
})();
