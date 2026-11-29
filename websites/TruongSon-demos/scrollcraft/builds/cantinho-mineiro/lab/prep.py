"""Export the page's images. Run from the build folder after lab/cut.py: python lab/prep.py"""
import json
from PIL import Image
IG = "assets/source/ig/%03d.jpg"
OUT = "assets/%s.webp"
sizes = {}
def save(im, name, maxw, q=80):
    im = im.copy(); im.thumbnail((maxw, maxw * 3)); im.save(OUT % name, quality=q, method=6); sizes[name] = list(im.size); return im.size
def crop(i, ar, name, w=900, fy=0.5, fx=0.5, box=None):
    im = Image.open(IG % i).convert("RGB")
    if box: W, H = im.size; im = im.crop((int(box[0]*W), int(box[1]*H), int(box[2]*W), int(box[3]*H)))
    W, H = im.size
    if W / H > ar: nw = H * ar; x0 = (W - nw) * fx; im = im.crop((int(x0), 0, int(x0 + nw), H))
    else: nh = W / ar; y0 = (H - nh) * fy; im = im.crop((0, int(y0), W, int(y0 + nh)))
    return save(im, name, w, 78)
save(Image.open("lab/cuts/pot.png"), "pot", 900, 84)
save(Image.open("lab/cuts/pot-feijao.png"), "pot-feijao", 800, 84)
save(Image.open("lab/cuts/bowl-macarrao.png"), "bowl-macarrao", 640, 84)
for n in ("lime1", "lime2"): save(Image.open(f"lab/cuts/{n}.png"), n, 240, 86)
save(Image.open(IG % 158).convert("RGB"), "fire", 1080, 80)
save(Image.open("assets/source/ig-avatar.png").convert("RGB"), "avatar", 148, 88)
# the buffet ribbon: their trays, 4:3
TRAYS = [(16, 0.5), (14, 0.55), (21, 0.5), (42, 0.5), (99, 0.45), (19, 0.5), (95, 0.5), (44, 0.4), (17, 0.5)]
for k, (i, fy) in enumerate(TRAYS): crop(i, 4 / 3, f"tray{k+1}", 760, fy)
# plates on their engraved table, kept in their own 4:5 shape
for k, i in enumerate((46, 101, 47)): crop(i, 4 / 5, f"plate{k+1}", 760)
json.dump(sizes, open("lab/sizes.json", "w"), indent=1)
print(sizes)
