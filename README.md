# Alfred

Asistente personal por voz: una nube azul que reacciona mientras Alfred habla.

- Web: https://flavioaudisio.github.io/alfred/
- Voz y conversación: agente de ElevenLabs Conversational AI (`@elevenlabs/client` 1.38.0, MIT, incluido en `index.html`).
- En iPhone: abrir en Safari → Compartir → "Añadir a pantalla de inicio".

## Panel diario (`/panel/`)

Finanzas, inversiones y salud (Helio Strap) en un solo panel: https://flavioaudisio.github.io/alfred/panel/

- Un solo archivo (`panel/index.html`), sin dependencias. Los datos se guardan en el navegador.
- Sincronización opcional PC ↔ iPhone con un Gist privado (token de GitHub con permiso Gists).
- Salud: Zepp → Apple Salud → Atajo de iPhone que abre `panel/?salud=1&sueno=…`, o importando los CSV de la exportación de Zepp.
- Widget de iPhone: `panel/widget-alfred.js` para Scriptable (lee `widget.json` del Gist).
