"""Word-level timestamps for the song (faster-whisper), written to analysis/words.json.
Usage: python tools/transcribe.py <wav> <out.json> [model]"""
import json, sys, time, wave
import numpy as np
from faster_whisper import WhisperModel

wav, out = sys.argv[1], sys.argv[2]
model_name = sys.argv[3] if len(sys.argv) > 3 else 'small.en'
t0 = time.time()
model = WhisperModel(model_name, device='cpu', compute_type='int8', cpu_threads=16)
with wave.open(wav) as w:
    audio = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
segments, info = model.transcribe(audio, language='en', word_timestamps=True, vad_filter=False,
                                  beam_size=5, condition_on_previous_text=False,
                                  initial_prompt='A pop song about stars, the moon, dreams and a time machine.')
res = []
for s in segments:
    res.append({'start': s.start, 'end': s.end, 'text': s.text.strip(),
                'words': [{'w': w.word.strip(), 's': round(w.start, 2), 'e': round(w.end, 2), 'p': round(w.probability, 2)} for w in s.words]})
    print(f'{s.start:7.2f} {s.end:7.2f}  {s.text.strip()}', flush=True)
json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('done in %.1fs' % (time.time() - t0))
