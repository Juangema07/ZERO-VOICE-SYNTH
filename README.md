# ZERO VOICE SYNTH

Laboratorio web experimental para probar perfiles de voz sintética. Primera versión estática, preparada para publicarse en GitHub Pages.

## Incluye en esta versión

- Interfaz adaptable a móvil y escritorio.
- Dos perfiles de prueba:
  - **KENJI-01 — Samurái ciborg:** perfil grave y de ritmo pausado.
  - **TAKEDA-01 — Guerrero japonés:** perfil sereno y de ritmo pausado.
- Texto editable (hasta 1200 caracteres).
- Selector de voces instaladas en el navegador.
- Controles de tono, velocidad y volumen.
- Reproducción y botón para detener.

## Ejecutar

Abre `index.html` en un navegador moderno o publica el repositorio con GitHub Pages. La síntesis usa la API `SpeechSynthesis` del navegador; las voces disponibles dependen del sistema operativo, navegador e idiomas instalados.

## Activar GitHub Pages

En GitHub abre **Settings → Pages**. En **Build and deployment**, selecciona **Deploy from a branch**, elige `main` y la carpeta `/ (root)`, y guarda. Cuando termine el despliegue, GitHub mostrará la URL pública.

## Límites conocidos de esta primera versión

Los nombres KENJI-01 y TAKEDA-01 son perfiles de configuración, no voces originales entrenadas ni clones de personas. Los controles modifican los parámetros que ofrece la síntesis del navegador; el carácter metálico avanzado, eco y reverberación requieren un motor de procesamiento de audio adicional. La API de voz del navegador no ofrece una forma estándar y fiable de exportar directamente la locución como MP3/WAV, por eso la exportación queda para una fase posterior.

## Próximas fases

1. Motor de efectos de audio real (filtros, distorsión, eco y reverberación).
2. Exportación de audio mediante un motor compatible.
3. Perfiles de voz ampliables y guardado de ajustes.
4. Integración futura de ZERO AI mediante un backend seguro.

**Seguridad:** nunca pongas claves privadas de API en `app.js` ni en ningún archivo público de GitHub Pages. La conexión con servicios de IA debe pasar por un servidor/backend que proteja las credenciales.
