"""Moteur XTTS-v2 local : chargement unique, synthèse par blocs, clonage de voix."""
from __future__ import annotations

import os
import re
import threading
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import torch

MODEL_DIR = Path(os.environ.get(
    "XTTS_MODEL_DIR",
    Path(os.environ.get("LOCALAPPDATA", "")) / "tts" / "tts_models--multilingual--multi-dataset--xtts_v2",
))

# Balises "pause" rendues en silence (secondes).
PAUSE_TAGS = {
    "short pause": 0.35, "pause courte": 0.35, "pause": 0.6,
    "long pause": 1.2, "pause longue": 1.2, "breath": 0.25, "respiration": 0.25,
}

# Préréglages de style : XTTS n'accepte pas de consigne de style en texte,
# on les traduit en paramètres de synthèse et en post-traitement.
STYLE_PRESETS = {
    "neutre":     {"speed": 1.00, "temp_delta": 0.00, "pitch": 0.0, "gain_db": 0.0},
    "chuchote":   {"speed": 0.92, "temp_delta": -0.10, "pitch": -0.5, "gain_db": -5.0, "whisper": True},
    "amical":     {"speed": 1.00, "temp_delta": 0.05, "pitch": 0.5, "gain_db": 0.0},
    "narration":  {"speed": 0.90, "temp_delta": -0.05, "pitch": -1.0, "gain_db": 1.0},
    "promo":      {"speed": 1.12, "temp_delta": 0.05, "pitch": 1.0, "gain_db": 2.0},
    "podcast":    {"speed": 0.97, "temp_delta": -0.05, "pitch": 0.0, "gain_db": 0.0},
    "dramatique": {"speed": 0.85, "temp_delta": 0.05, "pitch": -1.5, "gain_db": 1.5},
    "energique":  {"speed": 1.18, "temp_delta": 0.10, "pitch": 1.5, "gain_db": 2.0},
}

# Mots-clés reconnus dans une consigne de style libre (valeurs additives).
STYLE_KEYWORDS = [
    (r"lent|slow|posé|calme|calm", {"speed": -0.12}),
    (r"rapide|fast|vite|pressé|quick", {"speed": +0.15}),
    (r"chuchot|whisper|murmur", {"whisper": True}),
    (r"grave|deep|low", {"pitch": -2.0}),
    (r"aigu|high|bright", {"pitch": +2.0}),
    (r"énergi|energ|enthousias|excited|joyeux", {"speed": +0.08, "temp_delta": +0.10}),
    (r"triste|sad|mélancol", {"speed": -0.10, "pitch": -1.0}),
    (r"fort|loud|cri|shout", {"gain_db": +3.0}),
    (r"doux|soft|gentle", {"gain_db": -3.0}),
]

TAG_RE = re.compile(r"<\s*([^<>]{1,40}?)\s*>")


@dataclass
class Voice:
    gpt_cond_latent: torch.Tensor
    speaker_embedding: torch.Tensor


class Engine:
    def __init__(self, sfx_dir: Path):
        self.sfx_dir = sfx_dir
        self.model = None
        self.config = None
        self.device = "cpu"
        self.error: str | None = None
        self.loading = False
        self.lock = threading.Lock()  # une synthèse à la fois sur le GPU

    # ---------- chargement ----------
    def load(self) -> None:
        self.loading = True
        try:
            from TTS.tts.configs.xtts_config import XttsConfig
            from TTS.tts.models.xtts import Xtts

            cfg = XttsConfig()
            cfg.load_json(str(MODEL_DIR / "config.json"))
            model = Xtts.init_from_config(cfg)
            model.load_checkpoint(cfg, checkpoint_dir=str(MODEL_DIR), use_deepspeed=False)
            self.device = "cuda" if torch.cuda.is_available() else "cpu"
            model.to(self.device)
            model.eval()
            self.model, self.config = model, cfg
        except Exception as exc:  # signalé à l'interface via /api/health
            self.error = f"{type(exc).__name__}: {exc}"
        finally:
            self.loading = False

    @property
    def ready(self) -> bool:
        return self.model is not None

    @property
    def sample_rate(self) -> int:
        return int(self.config.audio.output_sample_rate) if self.config else 24000

    @property
    def languages(self) -> list[str]:
        return list(self.config.languages) if self.config else []

    def builtin_speakers(self) -> list[str]:
        if not self.ready or not self.model.speaker_manager:
            return []
        return list(self.model.speaker_manager.speakers.keys())

    def builtin_voice(self, name: str) -> Voice:
        s = self.model.speaker_manager.speakers[name]
        return Voice(s["gpt_cond_latent"], s["speaker_embedding"])

    # ---------- clonage ----------
    def clone(self, wav_paths: list[str]) -> Voice:
        with self.lock, torch.inference_mode():
            gpt, spk = self.model.get_conditioning_latents(
                audio_path=wav_paths, gpt_cond_len=30, max_ref_length=60, sound_norm_refs=True,
            )
        return Voice(gpt.cpu(), spk.cpu())

    # ---------- synthèse ----------
    @staticmethod
    def resolve_style(style: str | None, style_text: str | None) -> dict:
        out = dict(STYLE_PRESETS.get((style or "neutre").lower(), STYLE_PRESETS["neutre"]))
        for pattern, delta in STYLE_KEYWORDS:
            if not style_text or not re.search(pattern, style_text, re.I):
                continue
            for k, v in delta.items():
                if k == "whisper":
                    if not out.get("whisper"):
                        out["whisper"] = True
                        out["gain_db"] = out.get("gain_db", 0.0) - 5.0
                else:  # speed, pitch, gain_db, temp_delta : additifs
                    out[k] = out.get(k, 0.0) + v
        out["speed"] = float(min(max(out["speed"], 0.6), 1.6))
        return out

    def segments(self, text: str):
        """Découpe le texte en ('text', str) / ('pause', s) / ('sfx', path)."""
        pos = 0
        for m in TAG_RE.finditer(text):
            chunk = text[pos:m.start()].strip()
            if chunk:
                yield "text", chunk
            tag = m.group(1).strip().lower()
            if tag in PAUSE_TAGS:
                yield "pause", PAUSE_TAGS[tag]
            else:
                f = self._sfx_file(tag)
                if f:
                    yield "sfx", f
            pos = m.end()
        tail = text[pos:].strip()
        if tail:
            yield "text", tail

    def _sfx_file(self, tag: str) -> Path | None:
        stem = re.sub(r"[^a-z0-9_-]+", "-", tag).strip("-")
        for ext in (".wav", ".flac", ".ogg", ".mp3"):
            p = self.sfx_dir / f"{stem}{ext}"
            if p.is_file():
                return p
        return None

    def _load_sfx(self, path: Path) -> np.ndarray:
        import soundfile as sf
        data, sr = sf.read(str(path), dtype="float32", always_2d=True)
        mono = data.mean(axis=1)
        if sr != self.sample_rate:
            import torchaudio.functional as AF
            mono = AF.resample(torch.from_numpy(mono), sr, self.sample_rate).numpy()
        return mono

    def synth_block(self, text: str, voice: Voice, language: str, settings: dict, style: dict,
                    voice_pitch: float = 0.0, voice_speed: float = 1.0) -> np.ndarray:
        sr = self.sample_rate
        temperature = min(max(settings.get("temperature", 0.75) + style.get("temp_delta", 0.0), 0.05), 1.5)
        speed = settings.get("speed", 1.0) * style["speed"] * voice_speed
        speed = float(min(max(speed, 0.5), 2.0))
        parts: list[np.ndarray] = []
        for kind, value in self.segments(text):
            if kind == "pause":
                parts.append(np.zeros(int(sr * value), dtype=np.float32))
            elif kind == "sfx":
                parts.append(self._load_sfx(value))
            else:
                with self.lock, torch.inference_mode():
                    out = self.model.inference(
                        value, language,
                        voice.gpt_cond_latent.to(self.device), voice.speaker_embedding.to(self.device),
                        temperature=float(temperature),
                        length_penalty=float(settings.get("length_penalty", 1.0)),
                        repetition_penalty=float(settings.get("repetition_penalty", 5.0)),
                        top_k=int(settings.get("top_k", 50)),
                        top_p=float(settings.get("top_p", 0.85)),
                        speed=speed,
                        enable_text_splitting=True,
                    )
                wav = out["wav"]
                wav = wav.cpu().numpy() if torch.is_tensor(wav) else np.asarray(wav, dtype=np.float32)
                parts.append(wav.astype(np.float32))
        if not parts:
            return np.zeros(0, dtype=np.float32)
        audio = np.concatenate(parts)
        return self.post_process(audio, pitch=style.get("pitch", 0.0) + voice_pitch,
                                 gain_db=style.get("gain_db", 0.0), whisper=style.get("whisper", False))

    def post_process(self, audio: np.ndarray, pitch: float = 0.0, gain_db: float = 0.0,
                     whisper: bool = False) -> np.ndarray:
        if audio.size == 0:
            return audio
        sr = self.sample_rate
        t = torch.from_numpy(audio).float()
        if abs(pitch) >= 0.25:
            import torchaudio.functional as AF
            t = AF.pitch_shift(t.unsqueeze(0), sr, n_steps=float(pitch), n_fft=1024).squeeze(0)
        if whisper:
            import torchaudio.functional as AF
            # voix soufflée : passe-haut + bruit modulé par l'enveloppe
            t = AF.highpass_biquad(t, sr, 450.0)
            env = torch.nn.functional.avg_pool1d(t.abs().view(1, 1, -1), 241, 1, 120).view(-1)[: t.numel()]
            t = 0.55 * t + 0.9 * torch.randn_like(t) * env
        # niveau homogène entre voix et blocs : RMS des parties parlées ramené à -18 dBFS
        voiced = t[t.abs() > 0.02]
        if voiced.numel() > sr // 10:
            rms = voiced.pow(2).mean().sqrt().item()
            t = t * (10 ** (-18 / 20) / max(rms, 1e-6))
        t = t * (10 ** (gain_db / 20))
        peak = t.abs().max().item()
        if peak > 0.98:
            t = t * (0.98 / peak)
        return t.numpy().astype(np.float32)
