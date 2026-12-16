"""Generate the voice-over clips (assets/voice/lXX.mp3) and the lip-sync data from tools/voice-lines.json.

Uses Kokoro (open-weight text-to-speech, Apache-2.0) via kokoro-onnx, then ffmpeg for a little room tone,
EQ, loudness and MP3.
    pip install kokoro-onnx soundfile scipy
    curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
    curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
    python3 tools/build_voices.py <folder with the two model files>

What it does for each line:
1. Speaks each sentence with a blended voice (two Kokoro voices mixed, so it sounds less "stock"),
   and joins the sentences with natural, slightly uneven pauses.
2. Adds a warm EQ and a very small room reflection so both people sound like they are in the same office.
3. Measures the finished MP3 30 times a second: how open the mouth is (speech energy) and how round it is
   (low vowels like "oh"/"oo" vs. bright "ee"/"s"), and writes that into hero.js (the MOUTH block),
   together with each line's text and duration (the LINES block).
To use real recordings instead: replace assets/voice/lXX.mp3 and run with --measure-only.
"""
import json, pathlib, re, subprocess, sys, tempfile
import numpy as np
import soundfile as sf

root = pathlib.Path(__file__).resolve().parent.parent
args = [a for a in sys.argv[1:] if not a.startswith('--')]
measure_only = '--measure-only' in sys.argv
out = root / 'assets' / 'voice'; out.mkdir(parents=True, exist_ok=True)
lines = json.load(open(root / 'tools' / 'voice-lines.json'))
FPS = 30

# consultant: calm, warm and confident; client: younger, brighter and a little quicker
VOICE = {'agent': ({'am_michael': 0.62, 'am_fenrir': 0.38}, 0.98), 'client': ({'am_puck': 0.72, 'am_echo': 0.28}, 1.03)}
FILTER = ('highpass=f=75,equalizer=f=190:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=1.5,deesser=i=0.3,'
          'aecho=0.9:0.55:19|31:0.09|0.06,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=120,'
          'loudnorm=I=-16:TP=-1.5:LRA=9,afade=t=in:d=0.02')

if not measure_only:
    from kokoro_onnx import Kokoro
    models = pathlib.Path(args[0] if args else '.')
    k = Kokoro(str(models / 'kokoro-v1.0.onnx'), str(models / 'voices-v1.0.bin'))
    rng = np.random.default_rng(7)
    for lid, who, start, text in lines:
        mix, speed = VOICE[who]
        style = sum(k.get_voice_style(v) * w for v, w in mix.items()).astype(np.float32)
        parts = [p for p in re.split(r'(?<=[.!?])\s+', text.replace('’', "'")) if p]
        audio = []
        for i, p in enumerate(parts):
            s, sr = k.create(p, voice=style, speed=speed, lang='en-us', clause_pause=0.14)
            audio.append(s)
            if i < len(parts) - 1:
                audio.append(np.zeros(int(sr * rng.uniform(0.26, 0.38)), dtype=np.float32))
        audio = np.concatenate([np.zeros(int(sr * 0.04), np.float32), *audio, np.zeros(int(sr * 0.12), np.float32)])
        with tempfile.NamedTemporaryFile(suffix='.wav') as w:
            sf.write(w.name, audio, sr)
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', w.name, '-af', FILTER,
                            '-ac', '1', '-ar', '24000', '-b:a', '56k', str(out / f'{lid}.mp3')], check=True)

def measure(path):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(path), '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'],
                         check=True, capture_output=True).stdout
    x = np.frombuffer(raw, np.float32); sr = 16000; hop = sr // FPS; win = hop * 2
    n = max(1, (len(x) - win) // hop + 1)
    freqs = np.fft.rfftfreq(win, 1 / sr); han = np.hanning(win)
    lo = (freqs >= 200) & (freqs < 900); hi = (freqs >= 900) & (freqs < 4000)
    e, r = np.zeros(n), np.zeros(n)
    for i in range(n):
        sp = np.abs(np.fft.rfft(x[i * hop:i * hop + win] * han)) ** 2
        a, b = sp[lo].sum(), sp[hi].sum()
        e[i] = 10 * np.log10(a + b + 1e-10); r[i] = a / (a + b + 1e-10)
    top = np.percentile(e, 97)
    op = np.clip((e - (top - 32)) / 32, 0, 1) ** 1.25
    sm = np.zeros(n); v = 0.0
    for i in range(n):  # mouths open fast and close a little slower
        v += (op[i] - v) * (0.75 if op[i] > v else 0.45); sm[i] = v
    rnd = np.clip((r - 0.45) / 0.45, 0, 1) * (sm > 0.15)
    enc = lambda a: ''.join('0123456789abcdef'[int(round(c * 15))] for c in a)
    return len(x) / sr, enc(sm), enc(rnd)

mouth, durs = {}, {}
for lid, who, start, text in lines:
    d, o, rd = measure(out / f'{lid}.mp3')
    mouth[lid] = [o, rd]; durs[lid] = d
    print(f'{lid} {who:6} {d:5.2f}s')

# check every line ends before the next one starts
for (lid, _, a, _), nxt in zip(lines, lines[1:] + [None]):
    end = a + durs[lid]  # the clip already ends with a short silence
    if nxt and end > nxt[2]:
        print(f'WARNING {lid} ends at {end:.2f}s, after {nxt[0]} starts at {nxt[2]}s — shorten it or move the next line')

js = (root / 'hero.js').read_text()
q = lambda s: s.replace('\\', '\\\\').replace("'", '’')
block = '\n'.join(f"    {{ id: '{lid}', a: {a}, d: {durs[lid] - 0.1:.2f}, who: '{who}', text: '{q(text)}' }}," for lid, who, a, text in lines)
js = re.sub(r'(/\* LINES:BEGIN \*/\n).*?(\n\s*/\* LINES:END \*/)', lambda m: m.group(1) + block + m.group(2), js, flags=re.S)
mjs = 'const MOUTH = { fps: %d, lines: %s };' % (FPS, json.dumps(mouth, separators=(',', ':')))
js = re.sub(r'(/\* MOUTH:BEGIN \*/\n).*?(\n\s*/\* MOUTH:END \*/)', lambda m: m.group(1) + '  ' + mjs + m.group(2), js, flags=re.S)
(root / 'hero.js').write_text(js)
print('hero.js updated (LINES + MOUTH)')
