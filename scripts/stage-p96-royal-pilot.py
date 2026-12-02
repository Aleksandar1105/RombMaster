#!/usr/bin/env python3
"""Stage only a complete seven-image Royal Gold pilot; never equip or approve.
Requires Pillow. Dry run is default. Source files: home.png, quick.png,
career.png, gameplay.png, victory.png, defeat.png, draw.png (or .jpg/.webp).
"""
import argparse, hashlib, io, json, re
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / 'design/theme-p96-asset-contract.json'
CSS = ROOT / 'src/theme-p96-assets.css'
SCENES = ('home','quick','career','gameplay','victory','defeat','draw')
BUDGET = 250 * 1024
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('input_dir', type=Path)
parser.add_argument('--apply', action='store_true', help='write staged preview assets and routing; does not approve them')
args = parser.parse_args()
manifest = json.loads(MANIFEST.read_text(encoding='utf-8'))
css = CSS.read_text(encoding='utf-8')
pack = manifest['packs']['royal']['slots']
if any(pack[s]['approved'] is not None for s in SCENES):
    raise SystemExit('Refusing to replace approved artwork')
prepared = {}
for scene in SCENES:
    matches = [args.input_dir / (scene + ext) for ext in ('.png','.jpg','.jpeg','.webp') if (args.input_dir / (scene + ext)).is_file()]
    if len(matches) != 1:
        raise SystemExit(f'{scene}: expected exactly one source image')
    with Image.open(matches[0]) as source:
        image = ImageOps.exif_transpose(source)
        w,h = image.size
        if w < 900 or h < 1600 or abs(w/h - 9/16) > .035:
            raise SystemExit(f'{scene}: requires portrait 9:16 source, at least 900x1600; got {w}x{h}')
        image = ImageOps.fit(image.convert('RGB'), (1440,2560), Image.Resampling.LANCZOS)
        data = None
        for quality in range(90,39,-5):
            out = io.BytesIO()
            image.save(out, 'WEBP', quality=quality, method=6)
            if len(out.getvalue()) <= BUDGET:
                data = out.getvalue()
                break
        if data is None:
            raise SystemExit(f'{scene}: could not meet WebP budget without excessive quality loss')
    digest = hashlib.sha256(data).hexdigest()
    prepared[scene] = (data,digest)
if len({digest for _,digest in prepared.values()}) != len(SCENES):
    raise SystemExit('Duplicate images detected; each scene requires distinct art')
# All inputs and exact CSS anchors are validated before writing any file.
start = css.index(':root[data-edition="core"][data-skin="royal"],')
end = css.index('\n}', start) + 2
block = css[start:end]
for scene,(data,digest) in prepared.items():
    entry = pack[scene]
    if entry['candidate'] != '/assets/themes/royal/'+scene+'.webp':
        raise SystemExit('Unexpected destination')
    old = entry['preview'] or entry['fallback']
    anchor = f"--rm-theme-{scene}-bg:url('{old}');"
    if block.count(anchor) != 1:
        raise SystemExit(f'{scene}: CSS and contract mismatch')
    block = block.replace(anchor, f"--rm-theme-{scene}-bg:url('{entry['candidate']}');")
    entry.update(preview=entry['candidate'],sha256=digest,bytes=len(data))
    print(scene, len(data), digest)
if args.apply:
    for scene,(data,_) in prepared.items():
        dest=ROOT/'src/public'/pack[scene]['candidate'].lstrip('/')
        dest.parent.mkdir(parents=True,exist_ok=True)
        dest.write_bytes(data)
    CSS.write_text(css[:start]+block+css[end:],encoding='utf-8')
    MANIFEST.write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
    print('ROYAL_PILOT_STAGED: 7/7; visual approval and readiness remain OPEN')
else:
    print('ROYAL_PILOT_DRY_RUN: 7/7; no files changed')
