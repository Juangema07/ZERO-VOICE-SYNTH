# ZERO VOICE SYNTH

Laboratorio web experimental para crear voces sintéticas. Publicable en GitHub Pages.

## Motor de voz

La síntesis usa **Piper TTS** en el navegador mediante ONNX Runtime Web y WebAssembly. El texto se procesa localmente; no se envía a una API de voz. La primera vez que se usa cada perfil, el navegador descarga su modelo desde Hugging Face y lo conserva en su almacenamiento local cuando es compatible.

### Perfiles incluidos

- **KENJI-01:** `es_MX-ald-medium` — español de México.
- **TAKEDA-01:** `es_ES-davefx-medium` — español de España.

Son perfiles basados en voces preentrenadas de Piper, no voces originales entrenadas para estos personajes ni imitaciones de personas reales. Puedes cambiar la voz desde el selector del estudio.

## Controles

- Texto editable de hasta 1200 caracteres.
- Dos modelos neuronales de español.
- Ajuste de tono/velocidad durante la reproducción.
- Control de volumen.
- Reproducir, detener y descargar WAV.

El ajuste de tono y velocidad modifica la velocidad de reproducción del WAV, por lo que ambos pueden afectar también la duración del audio. No se usa `SpeechSynthesis` del navegador como motor alternativo.

## Primera carga y requisitos

- Se necesita conexión a internet para descargar el motor, los archivos WebAssembly y el modelo de voz.
- Cada modelo Piper ocupa aproximadamente 60–65 MB; el navegador puede guardarlo en su almacenamiento local para siguientes usos.
- Usa un navegador moderno con soporte para módulos JavaScript, WebAssembly, Web Audio y almacenamiento del navegador.
- Publica la página mediante HTTPS (por ejemplo, GitHub Pages).

## Ejecutar y publicar

Abre `index.html` en un servidor local o publica el repositorio con GitHub Pages.

Para publicar: **Settings → Pages → Deploy from a branch → main → /(root) → Save**.

## Recursos y licencias

- Motor web: [@jtsage/piper-tts-web](https://www.npmjs.com/package/@jtsage/piper-tts-web) — MIT.
- Modelos de voz: [Piper Voices](https://huggingface.co/rhasspy/piper-voices) — revisa la licencia MIT y las fichas de cada voz.
- Runtime: [ONNX Runtime Web](https://www.npmjs.com/package/onnxruntime-web).
- Fonemizador WebAssembly: [piper-wasm](https://www.npmjs.com/package/@diffusionstudio/piper-wasm).

Los modelos no se guardan en este repositorio para mantenerlo ligero; se descargan en tiempo de ejecución.

## Próximas fases

1. Efectos de audio reales para KENJI-01 (filtro, saturación, distorsión y reverberación).
2. Más modelos y perfiles de voz.
3. Exportación por lotes y otros formatos de audio.
4. Integración futura de ZERO AI mediante un backend seguro.

**Seguridad:** nunca pongas claves privadas de API en `app.js` ni en ningún archivo público de GitHub Pages.
