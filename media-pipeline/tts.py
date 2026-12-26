"""Batch narration with Supertonic 3. Input: JSON list of {voice, lang, text, out, speed}. Licence: see README of this folder."""
import json, sys, wave
import numpy as np
import supertonic

RATE = 44100
tts = supertonic.TTS(intra_op_num_threads=2)
styles = {}
for j in json.load(open(sys.argv[1], encoding="utf-8")):
    style = styles.get(j["voice"]) or styles.setdefault(j["voice"], tts.get_voice_style(j["voice"]))
    x, _ = tts.synthesize(j["text"], voice_style=style, lang=j["lang"], total_steps=16, speed=j.get("speed", 1.0))
    x = np.asarray(x, dtype=np.float32).reshape(-1)
    # The model pads its sentences with silence; pauses are set by the film itself.
    loud = np.flatnonzero(np.abs(x) > 0.012)
    if len(loud):
        x = x[max(0, loud[0] - RATE // 25): loud[-1] + RATE // 10]
        # Same loudness for every sentence, without clipping.
        x = x * min(0.1 / float(np.sqrt((x ** 2).mean())), 0.95 / float(np.abs(x).max()))
    with wave.open(j["out"], "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE)
        f.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
