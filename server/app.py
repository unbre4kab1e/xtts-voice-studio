"""Atelier Voix : serveur local (FastAPI) autour de XTTS-v2."""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import tempfile
import threading
import time
import uuid
import zlib
from contextlib import asynccontextmanager
from contextvars import ContextVar
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from engine import Engine, STYLE_PRESETS, PAUSE_TAGS

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
VOICES = DATA / "voices"
OUTPUTS = DATA / "outputs"
PREVIEWS = DATA / "previews"
SFX = DATA / "sfx"
for d in (VOICES, OUTPUTS, PREVIEWS, SFX):
    d.mkdir(parents=True, exist_ok=True)
BUILTIN_META = DATA / "builtin_meta.json"
HISTORY = DATA / "history.json"

PREVIEW_TEXT = {
    "fr": "Bonjour ! Voici un aperçu de ma voix dans l'atelier.",
    "en": "Hello! Here is a short preview of my voice.",
    "es": "¡Hola! Esta es una muestra de mi voz.",
    "de": "Hallo! Das ist eine kurze Hörprobe meiner Stimme.",
    "it": "Ciao! Ecco un breve assaggio della mia voce.",
    "pt": "Olá! Esta é uma pequena amostra da minha voz.",
    "ar": "مرحبا! هذه عينة قصيرة من صوتي.",
}
ID_RE = re.compile(r"^[a-f0-9]{32}$")

# Genre indicatif des 58 voix studio de XTTS-v2 (modifiable dans l'interface).
FEMININE = {
    "Claribel Dervla", "Daisy Studious", "Gracie Wise", "Tammie Ema", "Alison Dietlinde", "Ana Florence",
    "Annmarie Nele", "Asya Anara", "Brenda Stern", "Gitta Nikolina", "Henriette Usha", "Sofia Hellen",
    "Tammy Grit", "Tanja Adelina", "Vjollca Johnnie", "Nova Hogarth", "Maja Ruoho", "Uta Obando",
    "Lidiya Szekeres", "Chandra MacFarland", "Szofi Granger", "Camilla Holmström", "Lilya Stainthorpe",
    "Zofija Kendrick", "Narelle Moon", "Barbora MacLean", "Alexandra Hisakawa", "Alma María", "Rosemary Okafor",
}

engine = Engine(SFX)


@asynccontextmanager
async def lifespan(_app):
    if os.environ.get("ATELIER_UI_ONLY") == "1":
        engine.error = "UI-only mode (ATELIER_UI_ONLY=1): model not loaded"
    else:
        threading.Thread(target=engine.load, daemon=True).start()
    yield


app = FastAPI(title="Atelier Voix", lifespan=lifespan)
UI_LANG: ContextVar[str] = ContextVar("ui_lang", default="en")


@app.middleware("http")
async def _ui_lang(request: Request, call_next):
    UI_LANG.set("fr" if request.headers.get("x-ui-lang", "").lower().startswith("fr") else "en")
    return await call_next(request)


def L(fr: str, en: str) -> str:
    """Message dans la langue de l'interface."""
    return fr if UI_LANG.get() == "fr" else en
_meta_lock = threading.Lock()
_latent_cache: dict[str, object] = {}


# ---------------------------------------------------------------- utilitaires
def read_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return default


def write_json(path: Path, data) -> None:
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    tmp.replace(path)


def require_ready():
    if not engine.ready:
        raise HTTPException(503, engine.error or L("Le modèle XTTS est en cours de chargement.", "The XTTS model is still loading."))


def custom_dir(vid: str) -> Path:
    if not ID_RE.match(vid):
        raise HTTPException(404, L("Voix inconnue", "Unknown voice"))
    d = VOICES / vid
    if not (d / "meta.json").is_file():
        raise HTTPException(404, L("Voix inconnue", "Unknown voice"))
    return d


def load_personas() -> dict[str, dict]:
    """Personnages : voix studio + hauteur + débit + style par défaut (server/personas.json)."""
    items = read_json(Path(__file__).resolve().parent / "personas.json", [])
    return {p["key"]: p for p in items if p.get("key") and p.get("base")}


PERSONAS = load_personas()
PERSONA_FIELDS = ("name", "description", "gender", "pitch", "use_case")


def list_voices() -> list[dict]:
    voices = []
    bmeta = read_json(BUILTIN_META, {})
    studio = set(engine.builtin_speakers())
    for key, p in PERSONAS.items():
        if studio and p["base"].startswith("b:") and p["base"][2:] not in studio:
            continue
        m = bmeta.get(f"p:{key}", {})
        voices.append({
            "id": f"p:{key}", "kind": "persona", "base": p["base"],
            **{f: m.get(f, p.get(f, "")) for f in PERSONA_FIELDS},
            "name_en": m.get("name", p.get("name_en") or p["name"]),
            "description_en": m.get("description", p.get("description_en") or p.get("description", "")),
            "style": p.get("style") or None, "style_text": p.get("style_text", ""),
            "language": m.get("language", "multi"), "favorite": bool(m.get("favorite")),
        })
    for name in engine.builtin_speakers():
        m = bmeta.get(name, {})
        voices.append({
            "id": f"b:{name}", "kind": "studio", "name": m.get("name", name),
            "description": m.get("description", "Voix studio XTTS-v2"),
            "gender": m.get("gender", "Féminin" if name in FEMININE else "Masculin"), "pitch": m.get("pitch", ""),
            "use_case": m.get("use_case", ""), "language": m.get("language", "multi"),
            "favorite": bool(m.get("favorite")),
        })
    for d in sorted(VOICES.iterdir(), key=lambda p: p.stat().st_mtime, reverse=True):
        m = read_json(d / "meta.json", None)
        if not m:
            continue
        m["id"] = f"c:{d.name}"
        voices.append(m)
    return voices


def resolve_voice(vid: str):
    """Renvoie (Voice, pitch_demi-tons, vitesse) pour un identifiant de voix."""
    if vid.startswith("b:"):
        name = vid[2:]
        if name not in engine.builtin_speakers():
            raise HTTPException(404, L(f"Voix studio inconnue : {name}", f"Unknown studio voice: {name}"))
        return engine.builtin_voice(name), 0.0, 1.0
    if vid.startswith("p:"):
        p = PERSONAS.get(vid[2:])
        if not p:
            raise HTTPException(404, L(f"Personnage inconnu : {vid[2:]}", f"Unknown character: {vid[2:]}"))
        base, bp, bs = resolve_voice(p["base"])
        return base, bp + float(p.get("pitch_shift", 0)), bs * float(p.get("speed", 1.0))
    if vid.startswith("c:"):
        d = custom_dir(vid[2:])
        m = read_json(d / "meta.json", {})
        if m.get("kind") == "design":
            base, p, s = resolve_voice(m["base"])
            return base, p + float(m.get("pitch_shift", 0)), s * float(m.get("speed", 1.0))
        if vid not in _latent_cache:
            lat = torch.load(d / "latents.pt", map_location="cpu")
            from engine import Voice
            _latent_cache[vid] = Voice(lat["gpt_cond_latent"], lat["speaker_embedding"])
        return _latent_cache[vid], 0.0, 1.0
    raise HTTPException(404, L("Voix inconnue", "Unknown voice"))


def persona_style(vid: str, style: str | None, style_text: str | None) -> tuple[str | None, str | None]:
    """Applique le style par défaut d'un personnage quand le bloc n'en précise aucun."""
    if style or style_text or not vid.startswith("p:"):
        return style, style_text
    p = PERSONAS.get(vid[2:], {})
    return p.get("style") or None, p.get("style_text") or None


def encode(audio: np.ndarray, path_wav: Path, fmt: str) -> Path:
    sf.write(str(path_wav), audio, engine.sample_rate, subtype="PCM_16")
    if fmt == "mp3" and shutil.which("ffmpeg"):
        mp3 = path_wav.with_suffix(".mp3")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(path_wav),
                        "-codec:a", "libmp3lame", "-q:a", "2", str(mp3)], check=True)
        return mp3
    return path_wav


# ---------------------------------------------------------------- schémas
class Settings(BaseModel):
    temperature: float = Field(0.75, ge=0.05, le=1.5)
    speed: float = Field(1.0, ge=0.5, le=2.0)
    top_p: float = Field(0.85, ge=0.05, le=1.0)
    top_k: int = Field(50, ge=1, le=200)
    repetition_penalty: float = Field(5.0, ge=1.0, le=20.0)
    length_penalty: float = Field(1.0, ge=-5.0, le=5.0)
    block_gap: float = Field(0.35, ge=0.0, le=3.0)


class Block(BaseModel):
    speaker: str                      # "1", "2", ...
    text: str = Field(..., max_length=5000)
    style: str | None = None          # préréglage
    style_text: str | None = None     # consigne libre


class GenerateRequest(BaseModel):
    title: str | None = None
    language: str = "fr"
    speakers: dict[str, str]          # slot -> id de voix
    blocks: list[Block]
    settings: Settings = Settings()
    format: str = "wav"


class DesignRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=60)
    description: str = ""
    base: str
    pitch_shift: float = Field(0.0, ge=-6, le=6)
    speed: float = Field(1.0, ge=0.6, le=1.6)
    gender: str = ""
    pitch: str = ""
    use_case: str = ""
    language: str = "multi"


class MetaPatch(BaseModel):
    name: str | None = None
    description: str | None = None
    gender: str | None = None
    pitch: str | None = None
    use_case: str | None = None
    language: str | None = None
    favorite: bool | None = None


# ---------------------------------------------------------------- routes

@app.get("/api/health")
def health():
    return {
        "ready": engine.ready, "loading": engine.loading, "error": engine.error,
        "device": engine.device, "gpu": torch.cuda.get_device_name(0) if torch.cuda.is_available() else None,
        "languages": engine.languages, "sample_rate": engine.sample_rate,
        "styles": list(STYLE_PRESETS), "pause_tags": list(PAUSE_TAGS),
        "sfx_tags": sorted(p.stem for p in SFX.iterdir() if p.is_file()),
        "mp3": bool(shutil.which("ffmpeg")),
    }


@app.get("/api/voices")
def voices():
    return list_voices()


@app.patch("/api/voices/{vid:path}")
def patch_voice(vid: str, patch: MetaPatch):
    changes = {k: v for k, v in patch.model_dump().items() if v is not None}
    with _meta_lock:
        if vid.startswith("b:") or vid.startswith("p:"):
            if vid.startswith("p:") and vid[2:] not in PERSONAS:
                raise HTTPException(404, L("Personnage inconnu", "Unknown character"))
            meta = read_json(BUILTIN_META, {})
            meta.setdefault(vid[2:] if vid.startswith("b:") else vid, {}).update(changes)
            write_json(BUILTIN_META, meta)
        else:
            d = custom_dir(vid.removeprefix("c:"))
            m = read_json(d / "meta.json", {})
            m.update(changes)
            write_json(d / "meta.json", m)
    return {"ok": True}


@app.delete("/api/voices/{vid:path}")
def delete_voice(vid: str):
    if not vid.startswith("c:"):
        raise HTTPException(400, L("Les voix studio et les personnages ne peuvent pas être supprimés.", "Studio voices and characters cannot be deleted."))
    d = custom_dir(vid[2:])
    shutil.rmtree(d)
    _latent_cache.pop(vid, None)
    for p in PREVIEWS.glob(f"{vid[2:]}*"):
        p.unlink(missing_ok=True)
    return {"ok": True}


@app.post("/api/voices/clone")
async def clone_voice(
    name: str = Form(...), description: str = Form(""), language: str = Form("multi"),
    gender: str = Form(""), pitch: str = Form(""), use_case: str = Form(""),
    consent: bool = Form(False), files: list[UploadFile] = File(...),
):
    require_ready()
    if not consent:
        raise HTTPException(400, L("Confirme que tu as le droit d'utiliser cette voix.", "Please confirm you have the right to use this voice."))
    vid = uuid.uuid4().hex
    d = VOICES / vid
    d.mkdir()
    try:
        refs = []
        with tempfile.TemporaryDirectory() as tmp:
            for i, f in enumerate(files[:5]):
                raw = await f.read()
                if len(raw) > 30 * 1024 * 1024:
                    raise HTTPException(413, L("Échantillon trop lourd (30 Mo max).", "Sample too large (30 MB max)."))
                src = Path(tmp) / f"in{i}{Path(f.filename or 'a.webm').suffix or '.webm'}"
                src.write_bytes(raw)
                dst = d / f"sample{i}.wav"
                to_wav(src, dst)
                refs.append(str(dst))
            voice = engine.clone(refs)
        torch.save({"gpt_cond_latent": voice.gpt_cond_latent, "speaker_embedding": voice.speaker_embedding},
                   d / "latents.pt")
        meta = {"kind": "clone", "name": name.strip()[:60] or "Ma voix", "description": description,
                "language": language, "gender": gender, "pitch": pitch, "use_case": use_case,
                "favorite": False, "created": time.time()}
        write_json(d / "meta.json", meta)
        return {"id": f"c:{vid}", **meta}
    except HTTPException:
        shutil.rmtree(d, ignore_errors=True)
        raise
    except Exception as exc:
        shutil.rmtree(d, ignore_errors=True)
        raise HTTPException(400, L(f"Échantillon illisible : {exc}", f"Unreadable sample: {exc}"))


def to_wav(src: Path, dst: Path) -> None:
    """Convertit un échantillon (wav/flac/ogg directement, sinon via ffmpeg) en WAV mono 22,05 kHz."""
    try:
        data, sr = sf.read(str(src), dtype="float32", always_2d=True)
        sf.write(str(dst), data.mean(axis=1), sr)
        return
    except Exception:
        pass
    if not shutil.which("ffmpeg"):
        raise HTTPException(400, L("Format non lu sans ffmpeg : envoie un WAV, FLAC ou OGG.", "Format not readable without ffmpeg: send WAV, FLAC or OGG."))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-ac", "1", "-ar", "22050", str(dst)],
                   check=True)


@app.post("/api/voices/design")
def design_voice(req: DesignRequest):
    require_ready()
    resolve_voice(req.base)  # valide la voix de base
    vid = uuid.uuid4().hex
    d = VOICES / vid
    d.mkdir()
    meta = {"kind": "design", **req.model_dump(), "favorite": False, "created": time.time()}
    write_json(d / "meta.json", meta)
    return {"id": f"c:{vid}", **meta}


@app.get("/api/voices/{vid:path}/preview")
def preview(vid: str, lang: str = "fr"):
    require_ready()
    lang = lang if lang in engine.languages else "en"
    key = re.sub(r"[^A-Za-z0-9_-]+", "_", vid.removeprefix("c:"))
    path = PREVIEWS / f"{key}_{lang}.wav"
    if vid.startswith("c:"):
        m = read_json(custom_dir(vid[2:]) / "meta.json", {})
        path = PREVIEWS / f"{key}_{lang}_{int(m.get('pitch_shift', 0) * 10)}_{int(m.get('speed', 1) * 100)}.wav"
    elif vid.startswith("p:"):
        sig = zlib.crc32(json.dumps(PERSONAS.get(vid[2:], {}), sort_keys=True).encode())
        path = PREVIEWS / f"{key}_{lang}_{sig:08x}.wav"
    text = PREVIEW_TEXT.get(lang, PREVIEW_TEXT["en"])
    persona = PERSONAS.get(vid[2:], {}) if vid.startswith("p:") else {}
    if lang == "fr" and persona.get("sample"):
        text = persona["sample"]
    elif lang == "en" and persona.get("sample_en"):
        text = persona["sample_en"]
    if not path.is_file():
        voice, p, s = resolve_voice(vid)
        style = engine.resolve_style(*persona_style(vid, None, None))
        audio = engine.synth_block(text, voice, lang, Settings().model_dump(), style, voice_pitch=p, voice_speed=s)
        sf.write(str(path), audio, engine.sample_rate, subtype="PCM_16")
    return FileResponse(path, media_type="audio/wav")


@app.post("/api/generate")
def generate(req: GenerateRequest):
    require_ready()
    if req.language not in engine.languages:
        raise HTTPException(400, L(f"Langue non prise en charge : {req.language}", f"Unsupported language: {req.language}"))
    blocks = [b for b in req.blocks if b.text.strip()]
    if not blocks:
        raise HTTPException(400, L("Aucun texte à lire.", "No text to read."))
    t0 = time.time()
    settings = req.settings.model_dump()
    gap = np.zeros(int(engine.sample_rate * req.settings.block_gap), dtype=np.float32)
    pieces, timeline, cursor = [], [], 0.0
    for i, b in enumerate(blocks):
        vid = req.speakers.get(b.speaker)
        if not vid:
            raise HTTPException(400, L(f"Aucune voix choisie pour l'intervenant {b.speaker}.", f"No voice selected for speaker {b.speaker}."))
        voice, p, s = resolve_voice(vid)
        style = engine.resolve_style(*persona_style(vid, b.style, b.style_text))
        audio = engine.synth_block(b.text, voice, req.language, settings, style, voice_pitch=p, voice_speed=s)
        dur = len(audio) / engine.sample_rate
        timeline.append({"block": i, "speaker": b.speaker, "start": round(cursor, 3), "end": round(cursor + dur, 3)})
        pieces.append(audio)
        cursor += dur
        if i < len(blocks) - 1 and gap.size:
            pieces.append(gap)
            cursor += req.settings.block_gap
    audio = np.concatenate(pieces)
    gid = uuid.uuid4().hex
    out = encode(audio, OUTPUTS / f"{gid}.wav", req.format)
    entry = {
        "id": gid, "file": out.name, "title": (req.title or blocks[0].text[:60]).strip(),
        "created": time.time(), "duration": round(len(audio) / engine.sample_rate, 2),
        "render_seconds": round(time.time() - t0, 1), "timeline": timeline,
        "request": req.model_dump(),
    }
    with _meta_lock:
        hist = read_json(HISTORY, [])
        hist.insert(0, entry)
        write_json(HISTORY, hist[:500])
    return {**entry, "url": f"/audio/{out.name}"}


@app.get("/api/history")
def history():
    return [{**h, "url": f"/audio/{h['file']}"} for h in read_json(HISTORY, [])]


@app.delete("/api/history/{gid}")
def delete_history(gid: str):
    if not ID_RE.match(gid):
        raise HTTPException(404, L("Inconnu", "Not found"))
    with _meta_lock:
        hist = read_json(HISTORY, [])
        keep = [h for h in hist if h["id"] != gid]
        write_json(HISTORY, keep)
    for p in OUTPUTS.glob(f"{gid}.*"):
        p.unlink(missing_ok=True)
    return {"ok": True}


app.mount("/audio", StaticFiles(directory=OUTPUTS), name="audio")
app.mount("/", StaticFiles(directory=ROOT / "web", html=True), name="web")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=int(os.environ.get("PORT", "7860")))
