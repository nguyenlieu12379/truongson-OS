"""Cut Casa Honduras' whole fried fish out of their own Google owner photo (g071). No AI fill, no generated pixels.
The fish lies diagonally on a white square plate with limes, pickled onion and a tomato slice on its side; its tail
runs off the plate onto the dark table. Seed from the golden crust, GrabCut refines, keep the largest part, fill holes.
Then rotate so the fish lies level (head left).
Run from the build folder: python lab/cut.py
Writes lab/cuts/fish.png and the check sheet lab/check/fish.jpg (original crop, on white, black, the site ground)."""
import cv2, numpy as np, os, json
from scipy import ndimage as ndi
from PIL import Image

SRC = "assets/source/google/g071.jpg"
GROUND = (246, 246, 243)


def fish(img):
    h, w = img.shape[:2]
    x0, y0, x1, y1 = 70, 430, 1250, 1671
    hsv = cv2.cvtColor(cv2.GaussianBlur(img, (0, 0), 1.6), cv2.COLOR_BGR2HSV)
    H, S, V = [hsv[..., i].astype(int) for i in range(3)]
    m = np.full((h, w), cv2.GC_BGD, np.uint8)
    m[y0:y1, x0:x1] = cv2.GC_PR_BGD
    roi = np.zeros((h, w), bool); roi[y0:y1, x0:x1] = True
    gold = roi & (H >= 8) & (H <= 30) & (S > 70) & (V > 90)
    gold = ndi.binary_opening(gold, iterations=3)
    lab, k = ndi.label(gold); sz = ndi.sum(gold, lab, range(1, k + 1))
    gold = lab == (np.argmax(sz) + 1)
    m[ndi.binary_dilation(gold, iterations=6) & roi] = cv2.GC_PR_FGD
    m[ndi.binary_erosion(ndi.binary_fill_holes(gold), iterations=10)] = cv2.GC_FGD
    m[roi & (S < 22) & (V > 195)] = cv2.GC_BGD                    # the white plate
    m[roi & (H > 33) & (H < 95) & (S > 50)] = cv2.GC_BGD           # limes
    m[roi & ((H > 135) | (H < 4)) & (S > 90) & (V < 200) & ~ndi.binary_erosion(ndi.binary_fill_holes(gold), iterations=4)] = cv2.GC_BGD  # onion, table
    bg, fg = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(img, m, None, bg, fg, 7, cv2.GC_INIT_WITH_MASK)
    f = (m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)
    f = ndi.binary_opening(f, iterations=2)
    lab, k = ndi.label(f); sz = ndi.sum(f, lab, range(1, k + 1))
    f = lab == (np.argmax(sz) + 1)
    f = ndi.binary_fill_holes(ndi.binary_closing(f, iterations=3))
    # plate white showing between the fin rays near the edge: drop it (only within 30px of the outline)
    rim = f & ~ndi.binary_erosion(f, iterations=30)
    f = f & ~(rim & (S < 30) & (V > 190))
    return ndi.binary_opening(f, iterations=1)


def finish(name, img, fg, angle):
    a = (fg * 255).astype(np.uint8)
    a = cv2.GaussianBlur(a, (0, 0), 1.8)
    a = np.clip((a.astype(int) - 128) * 3 + 128, 0, 255).astype(np.uint8)
    a = cv2.erode(a, np.ones((3, 3), np.uint8), iterations=1)
    a = cv2.GaussianBlur(a, (0, 0), 0.8)
    rgba = cv2.cvtColor(img, cv2.COLOR_BGR2RGBA); rgba[..., 3] = a
    im = Image.fromarray(rgba); box = im.getbbox()
    orig = Image.open(SRC).convert("RGB").crop(box)
    im = im.crop(box).rotate(angle, resample=Image.BICUBIC, expand=True)
    im = im.crop(im.getbbox())
    os.makedirs("lab/cuts", exist_ok=True); os.makedirs("lab/check", exist_ok=True)
    im.save(f"lab/cuts/{name}.png")
    tiles = []
    for bg in ((255, 255, 255), (0, 0, 0), GROUND):
        t = Image.new("RGB", im.size, bg); t.paste(im, (0, 0), im); tiles.append(t)
    o = orig.copy(); o.thumbnail((im.height * 3, im.height))
    W = o.width + sum(t.width for t in tiles) + 30
    sheet = Image.new("RGB", (W, max(im.height, o.height)), (128, 128, 128))
    x = 0
    for t in [o] + tiles: sheet.paste(t, (x, 0)); x += t.width + 10
    sheet.thumbnail((2400, 700)); sheet.save(f"lab/check/{name}.jpg", quality=90)
    # a full-size check on black for edge inspection
    t = Image.new("RGB", im.size, (0, 0, 0)); t.paste(im, (0, 0), im); t.save(f"lab/check/{name}-black.jpg", quality=92)
    return list(box), im.size


if __name__ == "__main__":
    img = cv2.imread(SRC)
    f = fish(img)
    # the fish's axis: principal direction of the mask
    ys, xs = np.nonzero(f)
    c = np.cov(np.vstack([xs - xs.mean(), ys - ys.mean()]))
    ev, evec = np.linalg.eigh(c); v = evec[:, np.argmax(ev)]
    ang = np.degrees(np.arctan2(v[1], v[0]))
    if ang > 90: ang -= 180
    if ang < -90: ang += 180
    print("axis", round(ang, 1))
    b, s = finish("fish", img, f, ang)   # PIL rotates counter-clockwise: a fish going down-right by ang degrees levels out
    json.dump({"fish": {"box": b, "size": list(s), "angle": ang}}, open("lab/cuts.json", "w"), indent=1)
    print("fish", b, s)
