"""Prints what is said in part of a video as JSON. Usage: listen.py <file> <start> <end> <language> <lock file>"""
import fcntl
import json
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

path, start, end, language, lock = sys.argv[1:]
pcm = subprocess.run(
    ["ffmpeg", "-v", "error", "-ss", start, "-to", end, "-i", path, "-map", "0:a:0", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
    check=True, capture_output=True,
).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768

# One at a time on this machine: the model needs over 1 GB, and several agents may ask at once.
with open(lock, "w") as f:
    fcntl.flock(f, fcntl.LOCK_EX)
    model = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8", cpu_threads=6)
    segments, info = model.transcribe(audio, language=None if language == "auto" else language, word_timestamps=True)
    segments = list(segments)

print(json.dumps({
    "language": info.language,
    "text": "".join(s.text for s in segments).strip(),
    "confidence": round(float(np.mean([s.avg_logprob for s in segments])), 2) if segments else -9,
    "words": [
        {"text": w.word, "start": round(float(start) + float(w.start), 2), "end": round(float(start) + float(w.end), 2)}
        for s in segments for w in s.words
    ],
}, ensure_ascii=False))
