"""Optional maintainer tool. Run from repo root after changing lesson prompts.

Install piper-tts==1.9.2 in an isolated Python environment and FFmpeg on PATH.
Download en_GB-alba-medium.onnx and its .onnx.json companion from the model
directory linked in public/speech/CREDITS.txt. Run the following command.

python scripts/voice/generate.py /path/to/en_GB-alba-medium.onnx

Existing clips are reused. The browser does not need Piper or its model.
"""
import hashlib
import io
import json
from pathlib import Path
import subprocess
import sys
import wave

import onnxruntime as rt
from piper_tts import PiperVoice, SynthesisConfig
from piper_tts.config import PiperConfig

model = Path(sys.argv[1])
config = model.with_suffix('.onnx.json')
for path, digest in [
    (model, '1f9da809b6da1ef4190bb5dd6cce4f4af803274539e9cf9e0693085150bac3d7'),
    (config, 'ed4b1f015a8aae5eb26d4bdeed7b712c660f5698a0dd954aa6df9c8be60b900b'),
]:
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        sys.exit(f'Unexpected model or configuration file {path}')

options = rt.SessionOptions()
options.intra_op_num_threads = 2
options.inter_op_num_threads = 1
voice = PiperVoice(
    session=rt.InferenceSession(str(model), sess_options=options),
    config=PiperConfig.from_dict(json.loads(config.read_text())),
)
settings = SynthesisConfig(length_scale=1.06, sentence_silence=0.2, volume=.94)
out = Path('public/speech')
manifest = Path('src/lib/voice/library.json')
previous = json.loads(manifest.read_text()) if manifest.exists() else {}
cache = Path('node_modules/.cache/practice-speech')
cache.mkdir(exist_ok=True, parents=True)


def clip(line):
    if line in previous:
        name, start, end = previous[line]
        with (out / (name + '.bin')).open('rb') as f:
            f.seek(start)
            return f.read(end - start)
    path = cache / (hashlib.sha256(line.encode()).hexdigest()[:12] + '.mp3')
    if not path.exists():
        buf = io.BytesIO()
        text = line.replace('…', ',').replace('’', "'").replace('“', '').replace('”', '').replace('—', ', ')
        if not text.endswith(('.', '?', '!')):
            text = text.rstrip(',') + '.'
        with wave.open(buf, 'wb') as wav:
            voice.synthesize_wav(text, wav, syn_config=settings)
        subprocess.run([
            'ffmpeg', '-loglevel', 'error', '-y', '-i', 'pipe:0', '-codec:a', 'libmp3lame',
            '-b:a', '40k', '-map_metadata', '-1', str(path)
        ], input=buf.getvalue(), check=True)
    return path.read_bytes()


# Each entry is a complete MP3. Adjacent turns share packs and a small browser
# cache. The first two clips have their own pack for fast first playback.
lines = json.loads(subprocess.check_output([
    'node', '--import', 'tsx', '-e',
    "console.log(JSON.stringify(require('./scripts/voice/prompts.ts').phrases()))",
]))
# Preserve unmodified packs so an extra test set does not invalidate the
# browser cache for unrelated lessons. Repack any files with removed clips.
wanted = set(lines)
changed = {entry[0] for line, entry in previous.items() if line not in wanted}
index = {line: entry for line, entry in previous.items() if entry[0] not in changed}
missing = [line for line in lines if line not in index]
packed = bytearray()
entries = []
for i, line in enumerate(missing):
    start = len(packed)
    packed.extend(clip(line))
    entries.append((line, start, len(packed)))
    if line == lines[1] or len(packed) >= 320_000 or i == len(missing) - 1:
        name = hashlib.sha256(packed).hexdigest()[:12]
        (out / (name + '.bin')).write_bytes(packed)
        for key, start, end in entries:
            index[key] = (name, start, end)
        entries.clear()
        packed.clear()

rows = [f'  {json.dumps(key, ensure_ascii=False)}: {json.dumps(index[key])}'
        for key in lines]
manifest.write_text('{\n' + ',\n'.join(rows) + '\n}\n')
obsolete = {v[0] for v in previous.values()} - {v[0] for v in index.values()}
if obsolete:
    print('Review obsolete speech packs before deleting:', sorted(obsolete))
print(f'{len(index)} clips, {len(set(v[0] for v in index.values()))} packs')
