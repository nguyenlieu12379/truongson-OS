"""Cut the small drifting items out of their own photos (no AI fill, no generated pixels):
mug: the white coffee mug on their breakfast tray (fb-44); avocado: the two avocado slices on the same plate (fb-44);
lime1, lime2: the two lime wedges on the corner of the fish plate (g071). All clear of their logo stamp.
Seed from colour inside a box, GrabCut refines, keep the largest part, fill holes.
Run from the build folder: python lab/cut_items.py
Writes lab/cuts/<name>.png and lab/check/<name>.jpg (original crop, on white, black, the site ground)."""
import cv2, numpy as np, os, json
from scipy import ndimage as ndi
from PIL import Image

GROUND = (246, 246, 243)


def grab(img, box, seed, bgmask=None, it=7):
    h, w = img.shape[:2]
    x0, y0, x1, y1 = [int(v) for v in (box[0] * w, box[1] * h, box[2] * w, box[3] * h)]
    hsv = cv2.cvtColor(cv2.GaussianBlur(img, (0, 0), 1.4), cv2.COLOR_BGR2HSV)
    H, S, V = [hsv[..., i].astype(int) for i in range(3)]
    m = np.full((h, w), cv2.GC_BGD, np.uint8)
    m[y0:y1, x0:x1] = cv2.GC_PR_BGD
    roi = np.zeros((h, w), bool); roi[y0:y1, x0:x1] = True
    s = roi & seed(H, S, V)
    s = ndi.binary_opening(s, iterations=2)
    lab, k = ndi.label(s); sz = ndi.sum(s, lab, range(1, k + 1))
    s = lab == (np.argmax(sz) + 1)
    m[ndi.binary_dilation(s, iterations=4) & roi] = cv2.GC_PR_FGD
    m[ndi.binary_erosion(ndi.binary_fill_holes(s), iterations=6)] = cv2.GC_FGD
    if bgmask is not None: m[roi & bgmask(H, S, V) & ~ndi.binary_erosion(ndi.binary_fill_holes(s), iterations=3)] = cv2.GC_BGD
    bg, fg = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(img, m, None, bg, fg, it, cv2.GC_INIT_WITH_MASK)
    f = (m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)
    f = ndi.binary_opening(f, iterations=2)
    lab, k = ndi.label(f); sz = ndi.sum(f, lab, range(1, k + 1))
    f = lab == (np.argmax(sz) + 1)
    return ndi.binary_fill_holes(ndi.binary_closing(f, iterations=3)), (H, S, V)


def clean(name, f, hsv, RGB=None):
    H, S, V = hsv
    if name == "mug":
        # smooth the base, then open the handle's hole again (tray showing through: tinted, mid-dark; the coffee is darker)
        f = ndi.binary_closing(f, structure=np.ones((3, 3)), iterations=6)
        hole = f & (S > 32) & (V > 70) & (V < 170)
        lab, k = ndi.label(hole); sz = ndi.sum(hole, lab, range(1, k + 1))
        xs = np.nonzero(f)[1]; xcut = xs.min() + (xs.max() - xs.min()) * 0.62
        cx = ndi.center_of_mass(hole, lab, range(1, k + 1))
        f = f & ~np.isin(lab, [i + 1 for i in range(k) if sz[i] > 400 and cx[i][1] > xcut])   # only the handle's hole
        f = ndi.binary_opening(f, iterations=2)
    if name == "avocado":
        # an egg crumb touches its foot at the lower left: drop the bottom-left corner of the cut
        # egg crumb at its foot: brighter yellow than the flesh (R ~248 vs ~218), only in the bottom quarter
        ys = np.nonzero(f)[0]; ycut = ys.min() + (ys.max() - ys.min()) * 0.72
        egg = (RGB[..., 0] > 235) & (RGB[..., 1] > 185)
        egg[:int(ycut)] = False
        f = f & ~ndi.binary_dilation(egg & f, iterations=3)
    if name.startswith("lime"):
        rim = f & ~ndi.binary_erosion(f, iterations=9)
        f = f & ~(rim & ((H > 120) | (H < 18)) & (S > 35))   # the pickled onion's pink fringe
    f = ndi.binary_opening(f, iterations=1)
    lab, k = ndi.label(f); sz = ndi.sum(f, lab, range(1, k + 1))
    return lab == (np.argmax(sz) + 1)


def finish(name, src, img, fg):
    a = (fg * 255).astype(np.uint8)
    a = cv2.GaussianBlur(a, (0, 0), 1.6)
    a = np.clip((a.astype(int) - 128) * 3 + 128, 0, 255).astype(np.uint8)
    a = cv2.erode(a, np.ones((3, 3), np.uint8), iterations=1)
    a = cv2.GaussianBlur(a, (0, 0), 0.7)
    rgba = cv2.cvtColor(img, cv2.COLOR_BGR2RGBA); rgba[..., 3] = a
    im = Image.fromarray(rgba); box = im.getbbox(); im = im.crop(box)
    os.makedirs("lab/cuts", exist_ok=True); os.makedirs("lab/check", exist_ok=True)
    im.save(f"lab/cuts/{name}.png")
    tiles = [Image.open(src).convert("RGB").crop(box)]
    for bg in ((255, 255, 255), (0, 0, 0), GROUND):
        t = Image.new("RGB", im.size, bg); t.paste(im, (0, 0), im); tiles.append(t)
    sheet = Image.new("RGB", (im.width * 4 + 30, im.height), (128, 128, 128))
    for j, t in enumerate(tiles): sheet.paste(t, (j * (im.width + 10), 0))
    sheet.thumbnail((1600, 420)); sheet.save(f"lab/check/{name}.jpg", quality=90)
    return list(box), im.size


white = lambda H, S, V: (S < 40) & (V > 150)
green = lambda H, S, V: (H > 22) & (H < 48) & (S > 70) & (V > 90)
JOBS = {
    "mug": ("assets/source/fb/fb-44.jpg", (0.6, 0.02, 0.88, 0.4), white, lambda H, S, V: (S > 60) & (V < 140)),
    "avocado": ("assets/source/fb/fb-44.jpg", (0.46, 0.36, 0.68, 0.53), green, lambda H, S, V: ((H < 20) | (H > 160)) & (S > 60)),
    "lime1": ("assets/source/google/g071.jpg", (0.57, 0.29, 0.73, 0.47), green, lambda H, S, V: (H > 130) & (S > 60)),
    "lime2": ("assets/source/google/g071.jpg", (0.64, 0.4, 0.83, 0.52), green, lambda H, S, V: (H > 130) & (S > 60)),
}
if __name__ == "__main__":
    out = json.load(open("lab/cuts.json")) if os.path.exists("lab/cuts.json") else {}
    for n, (src, box, seed, bgm) in JOBS.items():
        img = cv2.imread(src)
        f, hsv = grab(img, box, seed, bgm)
        b, s = finish(n, src, img, clean(n, f, hsv, img[..., ::-1].astype(int)))
        out[n] = {"box": b, "size": list(s)}; print(n, b, s)
    json.dump(out, open("lab/cuts.json", "w"), indent=1)
