"""Fetch Google owner photos listed in assets/source/google-ids.txt.

usage: python lab/fetch.py thumbs      -> assets/source/google/tNNN.jpg at 500px + lab/contact.jpg
       python lab/fetch.py full 3 17   -> assets/source/google/gNNN.jpg at 2400px
"""
import sys, os, urllib.request, concurrent.futures as cf
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "source")
OUT = os.path.join(SRC, "google")
os.makedirs(OUT, exist_ok=True)
ids = [l.strip() for l in open(os.path.join(SRC, "google-ids.txt")) if l.strip()]


def get(n, size, prefix):
    path = os.path.join(OUT, f"{prefix}{n:03d}.jpg")
    if os.path.exists(path):
        return path
    url = f"https://lh3.googleusercontent.com/gps-cs-s/{ids[n-1]}=s{size}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as r, open(path, "wb") as f:
        f.write(r.read())
    return path


mode = sys.argv[1]
if mode == "thumbs":
    nums = range(1, len(ids) + 1)
    with cf.ThreadPoolExecutor(12) as ex:
        paths = list(ex.map(lambda n: get(n, 500, "t"), nums))
    cols, cell = 8, 240
    rows = (len(paths) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell, rows * cell), "white")
    d = ImageDraw.Draw(sheet)
    for i, p in enumerate(paths):
        im = Image.open(p).convert("RGB")
        im.thumbnail((cell - 6, cell - 22))
        x, y = (i % cols) * cell, (i // cols) * cell
        sheet.paste(im, (x + 3, y + 20))
        d.rectangle([x, y, x + 46, y + 18], fill="black")
        d.text((x + 4, y + 3), f"{i+1}", fill="white")
    sheet.save(os.path.join(ROOT, "lab", "contact.jpg"), quality=85)
    print(len(paths), "thumbs; sheet lab/contact.jpg")
else:
    for a in sys.argv[2:]:
        p = get(int(a), 2400, "g")
        print(p, Image.open(p).size)
