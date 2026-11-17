"""Stitch viewport tiles into one tall capture, then split it into GPU-friendly parts.

Writes <dir>/full.png and <dir>/part-NN.png (max 4000px tall each) plus <dir>/manifest.json.
"""
import json
import os
import sys

from PIL import Image

d = sys.argv[1]
meta = json.load(open(os.path.join(d, "tiles.json")))
tiles = sorted(f for f in os.listdir(os.path.join(d, "tiles")) if f.endswith(".png"))
first = Image.open(os.path.join(d, "tiles", tiles[0]))
scale = first.height / meta["vh"]
W = first.width
H = round(meta["total"] * scale)
canvas = Image.new("RGB", (W, H), "white")
for f, y in zip(tiles, meta["offsets"]):
    canvas.paste(Image.open(os.path.join(d, "tiles", f)).convert("RGB"), (0, round(y * scale)))
canvas.save(os.path.join(d, "full.png"))

parts = []
PART = 4000
for i, top in enumerate(range(0, H, PART)):
    name = f"part-{i:02d}.jpg"
    canvas.crop((0, top, W, min(H, top + PART))).save(os.path.join(d, name), quality=93, subsampling=0)
    parts.append({"src": name, "height": min(PART, H - top)})
json.dump({"width": W, "height": H, "scale": scale, "parts": parts}, open(os.path.join(d, "manifest.json"), "w"))
