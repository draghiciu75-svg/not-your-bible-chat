#!/usr/bin/env python3
"""Creates the light 1000x430 topic banners used on guide and question pages (www/img/banners/*.webp)
from the editorial photos. Run: python3 scripts/make-banners.py  (needs Pillow)."""
from PIL import Image, ImageOps
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "www", "img", "editorial")
OUT = os.path.join(ROOT, "www", "img", "banners")
# key -> vertical focus (0 = top, 1 = bottom) so the subject stays in the crop
FOCUS = {"ocean": .55, "stars": .65, "healing": .5, "rain": .45, "field": .62, "mountain": .5, "study": .6,
         "bible": .45, "library": .5, "community": .6, "coffee": .5, "forest": .6, "friends": .42}
os.makedirs(OUT, exist_ok=True)
for key, fy in FOCUS.items():
    im = Image.open(os.path.join(SRC, f"{key}.webp")).convert("RGB")
    im = ImageOps.fit(im, (1000, 430), method=Image.LANCZOS, centering=(0.5, fy))
    dst = os.path.join(OUT, f"{key}.webp")
    im.save(dst, "WEBP", quality=72, method=6)
    print(key, os.path.getsize(dst) // 1024, "KB")
