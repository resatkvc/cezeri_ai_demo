# Media pipeline

Offline tools that produce the bundled media. The app never runs them.

| Command | Output |
|---|---|
| `node icons.mjs` | app icon, adaptive icon, splash icon, favicon |
| `node classroom.mjs` | `assets/classroom/<teacher>.jpg`, the 3D classroom (own model, rendered with three.js) |
| `node teacher.mjs <rocketbox folder>` | `assets/teachers/`: transparent, looping clips (idle, talk, point, listen) and portraits of the four teachers |
| `node ocr.mjs [--samples]` | `assets/ocr/reader.html` (Tesseract with Turkish and English, Apache 2.0), sample question photos and `docs/kamera-ornek-sorular.pdf` |
| `node pdf.mjs` | `assets/pdf/<topic>.<lang>.pdf` |
| `node video.mjs --shard 0/4` | `assets/videos/<topic>.<lang>.mp4` |

The teachers are avatars of [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) (MIT, see `assets/teachers/LICENSE.md`): Male_Adult_08, Female_Adult_05, Business_Male_07 and Business_Female_01. The folder needs the `*_facial.fbx` files, the textures as PNG in `tex/` and the animations named in `teacher.mjs` in `anim/`.

Pictures and texts come from `src/`, so videos always match the app.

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
