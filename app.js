(() => {
  const profiles = {
    kenji: { name: "KENJI-01 / SAMURÁI CIBORG", text: "El sistema está activo. Mi voluntad no conoce límites.", pitch: 0.8, rate: 0.9, volume: 1 },
    takeda: { name: "TAKEDA-01 / GUERRERO JAPONÉS", text: "La verdadera fuerza nace de la calma y la disciplina.", pitch: 0.9, rate: 0.85, volume: 1 }
  };
  const $ = (id) => document.getElementById(id);
  const synth = window.speechSynthesis;
  let activeProfile = "kenji";
  let availableVoices = [];
  const textArea = $("speechText");
  const voiceSelect = $("voiceSelect");
  const status = $("statusMessage");

  function setStatus(message) { status.textContent = message; }
  function updateLabels() {
    $("pitchValue").textContent = Number($("pitch").value).toFixed(1);
    $("rateValue").textContent = Number($("rate").value).toFixed(1) + "×";
    $("volumeValue").textContent = Math.round(Number($("volume").value) * 100) + "%";
    $("charCount").textContent = textArea.value.length + " / 1200";
  }
  function loadVoices() {
    if (!synth) {
      voiceSelect.innerHTML = '<option value="">No compatible</option>';
      setStatus("Este navegador no ofrece síntesis de voz. Prueba con una versión reciente de Chrome, Edge o Safari.");
      $("speakBtn").disabled = true;
      return;
    }
    availableVoices = synth.getVoices();
    const previous = voiceSelect.value;
    voiceSelect.innerHTML = "";
    const preferred = availableVoices.filter(v => /^es([-_]|$)/i.test(v.lang));
    const rest = availableVoices.filter(v => !preferred.includes(v));
    const list = [...preferred, ...rest];
    if (!list.length) {
      voiceSelect.add(new Option("Voz predeterminada del dispositivo", ""));
      return;
    }
    list.forEach(v => voiceSelect.add(new Option(v.name + " — " + v.lang, String(availableVoices.indexOf(v)))));
    if (previous && [...voiceSelect.options].some(o => o.value === previous)) voiceSelect.value = previous;
    else {
      const spanishIndex = availableVoices.findIndex(v => /^es([-_]|$)/i.test(v.lang));
      if (spanishIndex >= 0) voiceSelect.value = String(spanishIndex);
    }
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
    if (synth) synth.cancel();
    updateLabels();
    setStatus("Perfil " + key.toUpperCase() + " cargado. Ajusta los controles y pulsa Generar voz.");
  }
  document.querySelectorAll(".voice-card").forEach(card => card.addEventListener("click", () => applyProfile(card.dataset.profile)));
  ["pitch", "rate", "volume"].forEach(id => $(id).addEventListener("input", updateLabels));
  textArea.addEventListener("input", updateLabels);
  $("speakBtn").addEventListener("click", () => {
    if (!synth) return setStatus("La síntesis de voz no está disponible en este navegador.");
    const text = textArea.value.trim();
    if (!text) return setStatus("Escribe algo primero para poder generar la voz.");
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-ES";
    utterance.pitch = Number($("pitch").value);
    utterance.rate = Number($("rate").value);
    utterance.volume = Number($("volume").value);
    const selectedVoice = voiceSelect.value;
    if (selectedVoice !== "" && availableVoices[Number(selectedVoice)]) {
      utterance.voice = availableVoices[Number(selectedVoice)];
      utterance.lang = utterance.voice.lang;
    }
    utterance.onstart = () => setStatus("Reproduciendo " + activeProfile.toUpperCase() + "…");
    utterance.onend = () => setStatus("Reproducción finalizada.");
    utterance.onerror = (event) => setStatus("No se pudo reproducir la voz (" + event.error + ").");
    synth.speak(utterance);
  });
  $("stopBtn").addEventListener("click", () => {
    if (synth) synth.cancel();
    setStatus("Reproducción detenida.");
  });
  $("resetBtn").addEventListener("click", () => applyProfile(activeProfile));
  if (synth) {
    loadVoices();
    if (synth.onvoiceschanged !== undefined) synth.onvoiceschanged = loadVoices;
  } else loadVoices();
  updateLabels();
})();