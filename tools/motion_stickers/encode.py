"""Packs rendered frames into looping WebP stickers and updates stickers/manifest.json.

Usage: python3 tools/motion_stickers/encode.py <frames folder> [pack ...]
Needs Pillow. Each sticker becomes <pack>/<id>.webp and a small moving
picture for the picker grid, <pack>/<id>_s.webp.
"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image

STICKERS = Path(__file__).resolve().parents[2] / 'stickers'
LOOP_MS = 2000


def save(frames, out, size, quality, alpha):
    ends = [round(LOOP_MS * (i + 1) / len(frames)) for i in range(len(frames))]
    small = [f.resize((size, size), Image.LANCZOS) for f in frames]
    small[0].save(out, save_all=True, append_images=small[1:], loop=0, quality=quality, alpha_quality=alpha,
                  method=4, duration=[b - a for a, b in zip([0] + ends, ends)])
    return out.stat().st_size


def encode(folder):
    frames = [Image.open(f).convert('RGBA') for f in sorted(folder.glob('*.png'))]
    # Start on the fullest frame: a paused editor shows the first frame, which must not be empty.
    area = [sum(i * n for i, n in enumerate(f.getchannel('A').histogram())) for f in frames]
    start = area.index(max(area))
    frames = frames[start:] + frames[:start]
    base = STICKERS / folder.parent.name
    base.mkdir(exist_ok=True)
    # Alpha quality under about 75 shows bands in smoke, glows and shadows.
    return save(frames, base / f'{folder.name}.webp', 480, 74, 80), save(frames, base / f'{folder.name}_s.webp', 176, 60, 72)


def write_manifest(listing):
    path = STICKERS / 'manifest.json'
    manifest = json.loads(path.read_text())
    entry = {s['id']: {'id': s['id'], 'file': f"{p['id']}/{s['id']}.webp", 'preview': f"{p['id']}/{s['id']}_s.webp", 'label': s['label']}
             for p in listing['packs'] for s in p['stickers']}
    old = {c['id']: c for c in manifest['categories'] if c['id'] != 'trending'}
    moving = [{'id': 'trending', 'label': 'Trending', 'stickers': [entry[i] for i in listing['trending']]}]
    for pack in listing['packs']:
        still = [s for s in old.pop(pack['id'], {'stickers': []})['stickers'] if s['file'].endswith('.png')]
        moving.append({'id': pack['id'], 'label': pack['label'], 'stickers': [entry[s['id']] for s in pack['stickers']] + still})
    manifest['categories'] = moving + list(old.values())
    for c in manifest['categories']:
        assert len(c['stickers']) >= 20, f"{c['id']} has under 20 stickers"
        assert len(c['label']) <= 24 and len({s['id'] for s in c['stickers']}) == len(c['stickers']), c['id']
        for s in c['stickers']:
            for key in ('file', 'preview'):
                assert key not in s or (STICKERS / s[key]).is_file(), s[key]
                assert key not in s or (STICKERS / s[key]).stat().st_size <= 2 << 20, f'{s[key]}: the app refuses files over 2 MB'
    text = json.dumps(manifest, indent=1, ensure_ascii=False) + '\n'
    assert len(text.encode()) < 256 * 1024, 'the app refuses a manifest over 256 KB'
    path.write_text(text)


if __name__ == '__main__':
    source, only = Path(sys.argv[1]), sys.argv[2:]
    folders = [f for f in sorted(source.glob('*/*')) if f.is_dir() and (not only or f.parent.name in only)]
    with ProcessPoolExecutor() as pool:
        sizes = list(pool.map(encode, folders))
    full, small = zip(*sizes)
    print(f'{len(sizes)} stickers, {sum(full) / 1e6:.1f} + {sum(small) / 1e6:.1f} MB, largest {max(full) // 1024} KB')
    if not only:
        write_manifest(json.loads((source / 'packs.json').read_text()))
