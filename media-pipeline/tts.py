"""Batch narration with Piper. Input: JSON list of {model, text, out, length}. Voices: see README of this folder."""
import json, sys, wave
from piper import PiperVoice, SynthesisConfig

jobs = json.load(open(sys.argv[1], encoding="utf-8"))
voices = {}
for j in jobs:
    v = voices.get(j["model"]) or voices.setdefault(j["model"], PiperVoice.load(j["model"]))
    with wave.open(j["out"], "wb") as f:
        v.synthesize_wav(j["text"], f, syn_config=SynthesisConfig(length_scale=j.get("length", 1.0)))
