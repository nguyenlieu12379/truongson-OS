"""Export the page's images. Run from the build folder after lab/cut.py: python lab/prep.py
Every photo is cropped to a region clear of their watermark (their logo and address are stamped on most posts);
the boxes are fractions of the source photo. Nothing is retouched."""
import json
from PIL import Image

OUT = "assets/%s.webp"
SRC = "assets/source/%s.jpg"


def save(im, name, maxw, q=80):
    im = im.copy(); im.thumbnail((maxw, maxw * 3)); im.save(OUT % name, quality=q, method=6); return list(im.size)


def crop(src, box, name, w=900):
    im = Image.open(SRC % src).convert("RGB"); W, H = im.size
    return save(im.crop((int(box[0] * W), int(box[1] * H), int(box[2] * W), int(box[3] * H))), name, w, 80)


sizes = {}
sizes["fish"] = save(Image.open("lab/cuts/fish.png"), "fish", 1600, 86)
# the small things that drift behind the menu: their coffee mug, avocado, two lime wedges (lab/cut_items.py)
for n, w in (("mug", 340), ("avocado", 305), ("lime1", 103), ("lime2", 164)):
    sizes[n] = save(Image.open(f"lab/cuts/{n}.png"), n, w, 86)
# the menu's front faces
PH = {
    "breakfast": ("fb/fb-60", [0, 0.02, 1, 0.74]),      # eggs, avocado, cream, casamiento, fried cheese
    "baleadas": ("google/g009", [0, 0.0, 1, 0.36]),     # folded baleadas in foil, logo is below
    "tipico": ("fb/fb-37", [0, 0.06, 1, 0.55]),         # chorizo, carne asada, casamiento, salad, pickled onion
    "sopas": ("fb/fb-04", [0, 0, 1, 0.86]),             # sopa marinera with crab legs, sopa de res
    # the backs: this week
    "domingo": ("google/g044", [0.012, 0.1, 0.47, 0.94]),      # sopa de gallina, the left half (text sits on the right)
    "room": ("google/g004", [0.24, 0.18, 0.44, 0.9]),    # their orange room, empty tables, clear of the diners
    "tacos": ("fb/fb-55", [0, 0, 1, 1]),                # Tacos Tuesday tray
    "pollo": ("fb/fb-36", [0, 0.0, 0.96, 0.44]),           # fried chicken, clear of the logo below
    "front": ("google/g019", [0.0, 0.12, 1, 0.78]),     # the storefront on Bissonnet
}
for k, (s, b) in PH.items(): sizes[k] = crop(s, b, k, 1000)
json.dump(sizes, open("lab/sizes.json", "w"), indent=1)
print(json.dumps(sizes))
