import { KokoroTTS } from "https://esm.sh/kokoro-js@1.2.1";

(() => {
  const profiles = {
    kenji: { name: "KENJI-01 / SAMURÁI CIBORG", text: "El sistema está activo. Mi voluntad no conoce límites.", pitch: 0.9, rate: 0.9, volume: 1, voice: "em_santa" },
    takeda: { name: "TAKEDA-01 / GUERRERO JAPONÉS", text: "La verdadera fuerza nace de la calma y la disciplina.", pitch: 1, rate: 1, volume: 1, voice: "em_alex" }
  };
  const $ = (id) => document.getElementById(id);
  let tts = null;
  let loading = null;
  let activeProfile = "kenji";
  let audioContext = null;
  let currentSource = null;
  let currentGain = null;
  let latestWavUrl = null;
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
  function makeWav(samples, sampleRate) {
    const pcm = new Int16Array(samples.length);
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      pcm[i] = s < 0 ? s * 32768 : s * 32767;
    }
    const wav = new ArrayBuffer(44 + pcm.length * 2);
    const view = new DataView(wav);
    const write = (offset, value) => {
      for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));
    };
    write(0, "RIFF");
    view.setUint32(4, 36 + pcm.length * 2, true);
    write(8, "WAVE");
    write(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, Math.round(sampleRate), true);
    view.setUint32(28, Math.round(sampleRate) * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    write(36, "data");
    view.setUint32(40, pcm.length * 2, true);
    for (let i = 0; i < pcm.length; i++) view.setInt16(44 + i * 2, pcm[i], true);
    return new Blob([wav], { type: "audio/wav" });
  }
  async function loadEngine() {
    if (tts) return tts;
    if (loading) return loading;
    loading = (async () => {
      $("speakBtn").disabled = true;
      setStatus("Cargando Kokoro IA neuronal. La primera descarga puede tardar; no cierres esta pestaña…");
      try {
        tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
          dtype: "q8",
          device: "wasm"
        });
        setStatus("Kokoro está cargado. No se utiliza la voz de Google ni SpeechSynthesis.");
        return tts;
      } catch (error) {
        tts = null;
        setStatus("Falló la carga de Kokoro. Revisa la conexión o prueba otro navegador. " + (error?.message || ""));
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
    setStatus("Perfil " + key.toUpperCase() + " cargado. La voz seleccionada se sintetiza con Kokoro.");
  }
  document.querySelectorAll(".voice-card").forEach(card => card.addEventListener("click", () => applyProfile(card.dataset.profile)));
  ["pitch", "rate", "volume"].forEach(id => $(id).addEventListener("input", updateLabels));
  textArea.addEventListener("input", updateLabels);

  $("speakBtn").addEventListener("click", async () => {
    const text = textArea.value.trim();
    if (!text) return setStatus("Escribe algo primero para poder generar la voz.");
    if (text.length > 1200) return setStatus("El texto supera el límite de 1200 caracteres.");
    stopAudio();
    $("downloadBtn").disabled = true;
    try {
      const engine = await loadEngine();
      setStatus("Sintetizando con Kokoro…");
      const result = await engine.generate(text, { voice: voiceSelect.value, speed: Number($("rate").value) });
      const samples = result.audio;
      const sampleRate = result.sampling_rate || 24000;
      if (!samples || !samples.length) throw new Error("Kokoro no devolvió muestras de audio.");
      const pitch = Number($("pitch").value);
      const wavBlob = makeWav(samples, sampleRate * pitch);
      if (latestWavUrl) URL.revokeObjectURL(latestWavUrl);
      latestWavUrl = URL.createObjectURL(wavBlob);
      $("downloadBtn").disabled = false;
      $("downloadBtn").onclick = () => {
        const a = document.createElement("a");
        a.href = latestWavUrl;
        a.download = "ZERO-" + activeProfile.toUpperCase() + "-" + Date.now() + ".wav";
        document.body.appendChild(a);
        a.click();
        a.remove();
      };

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error("Este navegador no admite reproducción de audio.");
      if (!audioContext) audioContext = new AudioContextClass();
      if (audioContext.state === "suspended") await audioContext.resume();
      const buffer = audioContext.createBuffer(1, samples.length, sampleRate);
      buffer.copyToChannel(Float32Array.from(samples), 0);
      currentSource = audioContext.createBufferSource();
      currentGain = audioContext.createGain();
      currentSource.buffer = buffer;
      currentSource.playbackRate.value = pitch;
      currentGain.gain.value = Number($("volume").value);
      currentSource.connect(currentGain);
      currentGain.connect(audioContext.destination);
      currentSource.onended = () => {
        currentSource = null;
        setStatus("Audio listo. Puedes escucharlo o descargarlo en WAV.");
      };
      currentSource.start();
      setStatus("Generado con Kokoro · " + voiceSelect.selectedOptions[0].text + ". Ya puedes descargar el WAV.");
    } catch (error) {
      setStatus("No se pudo generar el audio neuronal: " + (error?.message || "error desconocido"));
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
  console.info("[ZERO VOICE SYNTH] Kokoro neural TTS loaded as the only speech engine.");
})();