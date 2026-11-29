"""Export every web image for the page, and lab/sizes.json. Run from the build folder: python lab/prep.py
Circles are round crops of their own Google owner photos (pot tops and plates seen from above): centre x, y and
radius in source pixels, picked so the dish fills the round frame and nothing else (no people) gets in."""
from PIL import Image, ImageDraw
import json, os

G = "assets/source/google/g{}.jpg"
CIRCLES = {
    "egusi": ("013", 660, 1800, 450),   # egusi with assorted meat, in their black clay pot
    "efo": ("002", 700, 1020, 455),     # efo riro with assorted meat, clay pot (the diner's arm stays outside the crop)
    "yamc": ("002", 1930, 1075, 470),   # pounded yam on its leaf
    "abula": ("024", 620, 800, 560),    # amala under ewedu, gbegiri and stew
    "rice": ("011", 600, 820, 560),     # white rice and stew, egg and dodo
    "ofada": ("014", 1000, 1150, 740),  # ofada rice, stew, dodo and egg on a leaf
    "moimoi": ("016", 610, 1195, 400),  # moi moi elewe, steamed in leaves
}
os.makedirs("assets", exist_ok=True)
sizes = {}
for k, (n, cx, cy, r) in CIRCLES.items():
    im = Image.open(G.format(n)).convert("RGB").crop((cx - r, cy - r, cx + r, cy + r))
    im = im.resize((min(900, 2 * r),) * 2, Image.LANCZOS)
    im.save(f"assets/{k}.webp", quality=84, method=6)
    sizes[k] = list(im.size)
# Friday: their fish with dodo and pepper sauce, a tall frame (the photo is vertical)
im = Image.open(G.format("012")).convert("RGB"); im.thumbnail((1000, 1400), Image.LANCZOS)
im.save("assets/friday.webp", quality=84, method=6); sizes["friday"] = list(im.size)
# cutouts
for k, w in (("plate", 774), ("yam", 620), ("jollof", 1000), ("fish", 1100)):
    im = Image.open(f"lab/cuts/{k}.png"); im.thumbnail((w, w), Image.LANCZOS)
    im.save(f"assets/{k}.webp", quality=88, method=6, lossless=False); sizes[k] = list(im.size)
# their Instagram avatar (logo), round
im = Image.open("assets/source/ig-avatar-shot.png").convert("RGB")
w, h = im.size; c = min(w, h) - 20; im = im.crop(((w - c) // 2, (h - c) // 2, (w + c) // 2, (h + c) // 2)).resize((160, 160), Image.LANCZOS)
im.save("assets/avatar.webp", quality=90); sizes["avatar"] = [160, 160]
json.dump(sizes, open("lab/sizes.json", "w"), indent=1)
# check sheet of the circles
ks = list(CIRCLES); S = Image.new("RGB", (len(ks) * 310, 310), (30, 30, 30))
for i, k in enumerate(ks):
    t = Image.open(f"assets/{k}.webp").resize((300, 300)); m = Image.new("L", (300, 300), 0); ImageDraw.Draw(m).ellipse((0, 0, 299, 299), fill=255)
    S.paste(t, (i * 310, 5), m)
S.save("lab/check/circles.jpg", quality=85)
print(sizes)
