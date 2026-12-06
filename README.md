# ZERO VOICE SYNTH

Laboratorio web experimental para crear voces sintéticas. Publicable en GitHub Pages.

## Motor de voz actual

La síntesis principal usa **Kokoro-82M** mediante `kokoro-js` y Transformers.js. El modelo se descarga desde Hugging Face la primera vez y genera el audio localmente en el navegador; el texto no se envía a una API de voz. El primer inicio puede requerir una descarga grande y un navegador/dispositivo compatible.

Voces en español incluidas:
- `em_santa` — voz masculina.
- `em_alex` — voz masculina.
- `ef_dora` — voz femenina.

El perfil KENJI-01 usa inicialmente `em_santa`; TAKEDA-01 usa `em_alex`. Son perfiles de configuración sobre voces disponibles, no voces originales entrenadas ni imitaciones de personas reales.

## Controles

- Texto editable (hasta 1200 caracteres).
- Selector de voz neuronal en español.
- Velocidad de generación, tono de reproducción y volumen.
- Reproducción y botón para detener.

El control de tono cambia la velocidad de reproducción del audio y, por tanto, también puede cambiar su duración. Los efectos metálicos, eco y reverberación avanzados, además de exportación de audio, quedan para una siguiente fase.

## Ejecutar y publicar

Abre `index.html` en un navegador moderno o publica el repositorio con GitHub Pages. Para publicar: **Settings → Pages → Deploy from a branch → main → /(root) → Save**.

## Recursos y licencias

- Motor JavaScript: [kokoro-js](https://github.com/hexgrad/kokoro) — Apache-2.0.
- Modelo: [Kokoro-82M ONNX en Hugging Face](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX). Consulta la ficha y los avisos de licencia del modelo antes de redistribuirlo.
- Catálogo de voces y muestras: [Kokoro VOICES.md](https://github.com/hexgrad/kokoro/blob/main/kokoro.js/README.md).

Los modelos se descargan en tiempo de ejecución y no se guardan dentro de este repositorio, para mantenerlo ligero.

## Próximas fases

1. Efectos de audio reales para KENJI-01 (filtro, saturación, distorsión y reverberación).
2. Exportación WAV/MP3.
3. Más voces y perfiles configurables.
4. Integración futura de ZERO AI mediante un backend seguro.

**Seguridad:** nunca pongas claves privadas de API en `app.js` ni en ningún archivo público de GitHub Pages.
