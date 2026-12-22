"""Check that a speech recogniser understands each clip (pip install faster-whisper==1.2.1).

Run: python3 check-audio.py <folder with the faster-whisper-base.en model> <clip folder> ...
"""
import json, re, subprocess, sys, wave
from difflib import SequenceMatcher
import numpy as np
from faster_whisper import WhisperModel

js = """const s=require('fs').readFileSync('index.html','utf8').match(/\\/\\/ --- logic[^\\n]*\\n([\\s\\S]*?)\\/\\/ --- end logic/)[1];
console.log(JSON.stringify(Object.values(new Function(s+'return CLIPS')()).flat()))"""
clips = json.loads(subprocess.check_output(["node", "-e", js]))
split = lambda s: re.sub(r"[^a-z ]", "", s.lower().replace("-", " ")).split()


def load(path):  # 16 kHz floats, resampled by cutting the spectrum
    with wave.open(path) as w:
        x, rate = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768, w.getframerate()
    n = len(x) * 16000 // rate
    return (np.fft.irfft(np.fft.rfft(x)[: n // 2 + 1], n) * n / len(x)).astype(np.float32)


model = WhisperModel(sys.argv[1], device="cpu", compute_type="int8", cpu_threads=4)
for folder in sys.argv[2:]:
    bad = 0
    for c in clips:
        segments, _ = model.transcribe(load(f"{folder}/{c['file']}.wav"), language="en", temperature=0, condition_on_previous_text=False)
        heard = " ".join(s.text.strip() for s in segments)
        score = SequenceMatcher(None, split(c["text"]), split(heard)).ratio()
        if score < (0.9 if " " in c["text"] else 1):
            bad += 1
            print(f"{folder} {c['file']}: {score:.2f} heard {heard!r}")
    print(f"{folder}: {len(clips) - bad} of {len(clips)} understood")
