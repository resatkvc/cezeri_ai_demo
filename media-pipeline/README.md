# Media pipeline

Offline tools that produce the bundled media. The app never runs them.

| Command | Output |
|---|---|
| `node icons.mjs` | app icon, adaptive icon, splash icon, favicon |
| `node classroom.mjs` | `assets/classroom/<teacher>.jpg`, the 3D classroom (own model, rendered with three.js) |
| `node teacher.mjs <rocketbox folder>` | `assets/teachers/`: transparent, looping clips (idle, talk, point, listen) and portraits of the four teachers |
| `node team.mjs` | `assets/classroom/team.jpg`, the four teachers together (after `classroom.mjs` and `teacher.mjs`) |
| `node ocr.mjs [--samples]` | `assets/ocr/reader.html` (Tesseract with Turkish and English, Apache 2.0), sample question photos and `docs/kamera-ornek-sorular.pdf` |
| `node pdf.mjs` | `assets/pdf/<topic>.<lang>.pdf` |
| `node video.mjs --shard 0/4 [--out folder]` | `assets/videos/<topic>.<lang>.mp4` |
| `node voices.mjs [--jobs 4]` | `assets/voice/` and `src/services/voices/clips.ts`: every sentence the teachers always say |

The teachers are avatars of [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) (MIT, see `assets/teachers/LICENSE.md`): Male_Adult_08, Female_Adult_05, Business_Male_07 and Business_Female_01. The folder needs the `*_facial.fbx` files, the textures as PNG in `tex/` and the animations named in `teacher.mjs` in `anim/`.

Pictures and texts come from `src/`, so videos always match the app.

## Setup

1. `npm install` in this folder, then `node node_modules/ffmpeg-static/install.js`. Google Chrome must be installed (`CHROME_PATH` overrides the location).
2. `python3 -m venv venv && venv/bin/pip install supertonic==1.3.1`, then set `TTS_PYTHON=venv/bin/python` (absolute path). The voice model is downloaded on first use.
3. Run `teacher.mjs` before `video.mjs`: the videos are composed from its frames in `.work/`.

## Voices

Videos and recorded sentences are spoken by [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) (model licence: OpenRAIL-M, which asks that generated speech is disclosed). The app says so in the video intro and in Settings. `cast.mjs` gives every teacher one preset voice for both languages: Mizan M4, Damla F4, Divit M2, Echo F2. No real person's voice was cloned.

Run `voices.mjs` again after changing a text in `src/content` or `src/services/ai`: it records only new sentences and removes unused ones. A sentence without a recording is spoken by the device voice.
