# Atelier Voix

**English** · [Français](README.fr.md)

[![License: MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)
![Python 3.10–3.12](https://img.shields.io/badge/python-3.10%E2%80%933.12-3776AB.svg)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey.svg)
![Model](https://img.shields.io/badge/model-XTTS--v2-orange.svg)

**A private, 100% local voice studio for XTTS-v2.** Write multi-speaker dialogue, clone a voice
from a few seconds of audio, pick a ready-made character voice and export to WAV or MP3,
all in your browser, with nothing leaving your machine.

<!-- Add a screenshot or GIF here: docs/screenshot.png -->

## Features

- **Dialogue editor**: speech blocks, one speaker per block, unlimited speakers, reorder blocks, `Ctrl+Enter` to render, waveform player with per-speaker lanes.
- **Voice cloning**: upload 1–5 clips or record from the mic; a consent checkbox is required.
- **Voice design**: start from any voice and tune pitch and pace, then save it with a name and a description.
- **Character voices**: 10 ready-made personas (noir detective, meditation guide, stadium announcer, mad scientist…), defined in an editable `server/personas.json`.
- **Voice library**: the 58 XTTS studio voices plus your own, with filters (language, gender, pitch, use case, type), favorites and previews.
- **Styles and tags**: 8 delivery presets plus keyword hints (slow, fast, whisper, deep, high…); `<short pause>`, `<long pause>` and `<breath>` tags; optional sound effects for tags such as `<laugh>`.
- **17 languages**: the ones XTTS-v2 supports, including English, French, Spanish, German, Arabic, Chinese and Japanese.
- **English / French interface**, switchable live.
- **Local REST API**, with copy-paste snippets (curl, PowerShell, Python) generated from the current editor.
- **History**: every render is saved and can be reopened in the editor.
- **One-click Windows installer**: detects your GPU and installs the matching PyTorch build, then sets up Python, the dependencies and the model.

## Quick start (Windows 10/11)

1. **Code → Download ZIP** (or `git clone`) and unzip.
2. Double-click **`installer.cmd`**. It checks your machine, installs Python 3.12 if needed (asking first), creates a `.venv`, installs PyTorch (CUDA 11.8 build if an NVIDIA GPU is found, CPU otherwise) and the requirements, downloads XTTS-v2 (~1.9 GB) after you accept its license, and offers ffmpeg and a desktop shortcut.
3. Double-click **`demarrer.cmd`**. The app opens at http://127.0.0.1:7860; the model takes about 1–2 minutes to load.

Installer options: `-Verifier` (diagnostics only, changes nothing), `-Cpu`, `-ModelDir "C:\path\to\xtts_v2"`, `-AccepterTout` (answer yes to everything, including the model license).

Requirements: about 10 GB of free disk space and 8 GB of RAM. An NVIDIA GPU is strongly recommended (tested on an RTX 3050 with 4 GB of VRAM); CPU works but is much slower. The installer does not install GPU drivers.

## Manual install (Linux / macOS / Windows)

> Linux and macOS have not been tested yet. Feedback and pull requests are welcome.

```bash
git clone https://github.com/unbre4kab1e/xtts-voice-studio.git && cd xtts-voice-studio
python3 -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate

# PyTorch: NVIDIA GPU (CUDA 11.8) …
pip install torch==2.7.0 torchaudio==2.7.0 --index-url https://download.pytorch.org/whl/cu118
# … or CPU / macOS
# pip install torch==2.7.0 torchaudio==2.7.0

pip install -r requirements.txt

# Download XTTS-v2. By downloading it you accept the Coqui Public Model License (non-commercial).
python -c "from huggingface_hub import hf_hub_download as d; [d('coqui/XTTS-v2', f, local_dir='models/xtts_v2') for f in ['config.json','model.pth','vocab.json','speakers_xtts.pth']]"

XTTS_MODEL_DIR=models/xtts_v2 python server/app.py      # then open http://127.0.0.1:7860
```

## How XTTS limits are handled

XTTS-v2 is a great cloning model, but it has no text prompts for style. This is what the studio does about it:

| You ask for | What happens |
|---|---|
| A style ("whisper", "slow and deep"…) | It becomes speed, pitch shift, sampling temperature and gain. A whisper also gets a breathy filter. |
| `<short pause>` / `<long pause>` / `<breath>` | Real silences are inserted. |
| `<laugh>`, `<sigh>`, … | The file `data/sfx/<tag>.wav` is inserted if it exists; otherwise the tag is skipped. XTTS cannot laugh on its own. |
| A voice from a description | The voice starts from an existing timbre, with pitch and pace adjusted. XTTS cannot create a timbre from text. |
| Dictation (mic button) | It uses the browser's Web Speech API. In Chrome, that audio is sent to Google; everything else stays local. |

The interface is available in **English** and **French** (switch at the bottom left). More translations are welcome: they all live in `web/i18n.js`.

**Contributors without a GPU:** start the server with `ATELIER_UI_ONLY=1` to work on the interface without loading the model.

## API

```http
POST /api/generate
{"language":"en","speakers":{"1":"p:detective","2":"b:Ana Florence"},
 "blocks":[{"speaker":"1","text":"It was raining. <short pause> Again."},
           {"speaker":"2","text":"You're late.","style":"amical"}],
 "settings":{"temperature":0.75,"speed":1},"format":"wav"}
```

Other routes: `GET /api/health`, `GET /api/voices`, `POST /api/voices/clone` (multipart),
`POST /api/voices/design`, `PATCH|DELETE /api/voices/{id}`, `GET /api/voices/{id}/preview`,
`GET|DELETE /api/history`.

Voice IDs: `b:<studio voice>`, `p:<persona key>`, `c:<your voice>`.

## Custom characters

Add an entry to `server/personas.json`, then restart the server:

```json
{"key": "pirate", "name": "The Pirate", "description": "Gravelly, salty, theatrical.",
 "base": "b:Damien Black", "pitch_shift": -1.5, "speed": 0.95, "style": "dramatique",
 "gender": "Masculin", "pitch": "Grave", "use_case": "Jeu vidéo",
 "sample": "Arr, the sea gives, and the sea takes."}
```

## Responsible use

Only clone your own voice, or the voice of someone who has given you explicit permission.
Do not use cloned voices to deceive or impersonate anyone.

## License

The code is under the [MIT License](LICENSE). The XTTS-v2 model is **not** included in this repository: it is downloaded
from Hugging Face and distributed by Coqui under the [Coqui Public Model License](https://coqui.ai/cpml.txt), which
allows **non-commercial use only**.

## Credits

Built on [coqui-tts](https://github.com/idiap/coqui-ai-TTS) (XTTS-v2), PyTorch and FastAPI.
