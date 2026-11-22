#!/usr/bin/env python3
# Makes web-sized copies of every photo in photos/originals/ and writes them to photos/web/.
# Run it once after adding photos (needs Python 3 and Pillow):  python3 tools/prepare-photos.py
# build.js does not resize anything; it only copies photos/web/ into dist/.
import os, re, sys
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'photos', 'originals')
OUT = os.path.join(ROOT, 'photos', 'web')
LONG_SIDE = 1600
QUALITY = 80

def web_name(name):
    base, _ = os.path.splitext(name)
    base = re.sub(r'[^a-z0-9]+', '-', base.lower()).strip('-')
    return base + '.jpg'

os.makedirs(OUT, exist_ok=True)
made = 0
for name in sorted(os.listdir(SRC)):
    if name.startswith('.'):
        continue
    dest = os.path.join(OUT, web_name(name))
    src = os.path.join(SRC, name)
    if os.path.exists(dest) and os.path.getmtime(dest) >= os.path.getmtime(src) and '--force' not in sys.argv:
        continue
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    im.thumbnail((LONG_SIDE, LONG_SIDE))
    im.save(dest, 'JPEG', quality=QUALITY, optimize=True, progressive=True)
    made += 1
    print(f'{name} -> photos/web/{web_name(name)} {im.size[0]}x{im.size[1]}')
print(f'{made} photo(s) written to photos/web/')
