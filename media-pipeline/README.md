# Media pipeline

Offline tools that produce the bundled media. The app never runs them.

| Command | Output |
|---|---|
| `node icons.mjs` | app icon, adaptive icon, splash icon, favicon |
| `node classroom.mjs` | `assets/classroom/<teacher>.jpg`, the 3D classroom (own model, rendered with three.js) |
| `node pdf.mjs` | `assets/pdf/<topic>.<lang>.pdf` |
| `node video.mjs --shard 0/4` | `assets/videos/<topic>.<lang>.mp4` |

Pictures, characters and texts come from `src/`, so videos always match the app.

## Setup

1. `npm install` in this folder, then `node node_modules/ffmpeg-static/install.js`. Google Chrome must be installed (`CHROME_PATH` overrides the location).
2. `python3 -m venv venv && venv/bin/pip install piper-tts`
3. Download the voices into one folder and set `PIPER_VOICES` (folder) and `PIPER_PYTHON` (interpreter).

## Voice licences

| Voice | Source | Dataset licence (model card) |
|---|---|---|
| tr_TR-fahrettin-medium, tr_TR-fettah-medium | rhasspy/piper-voices, tag v1.0.0 | CC0 |
| en_US-john-medium, en_US-kristin-medium | rhasspy/piper-voices, main | Public domain (LibriVox) |

`tr_TR-dfki-medium` is CC BY-NC-SA and is deliberately not used.
