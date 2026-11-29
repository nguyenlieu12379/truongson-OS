"""Their plates on the engraved table, cut as ellipses fitted to the white rim. A plate is kept only if the whole
rim sits inside the photo with a margin (nothing cropped). Writes lab/cuts/plate-NNN.png + lab/check/plates.jpg"""
import cv2, numpy as np, sys, json
from scipy import ndimage as ndi
from PIL import Image
ids = [int(x) for x in (sys.argv[1:] or "31 45 46 47 51 52 53 61 62 63 64 65 101 38".split())]
out, tiles = {}, []
for i in ids:
    src = f"assets/source/ig/{i:03d}.jpg"; img = cv2.imread(src); h, w = img.shape[:2]
    hsv = cv2.cvtColor(cv2.GaussianBlur(img, (0, 0), 2), cv2.COLOR_BGR2HSV)
    white = (hsv[..., 1] < 60) & (hsv[..., 2] > 165)
    white = ndi.binary_opening(white, iterations=3)
    lab, n = ndi.label(white)
    if n == 0: print(i, "no white"); continue
    big = lab == (np.argmax(ndi.sum(white, lab, range(1, n + 1))) + 1)
    big = ndi.binary_fill_holes(ndi.binary_closing(big, iterations=8))
    cnts, _ = cv2.findContours(big.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    hull = cv2.convexHull(max(cnts, key=cv2.contourArea))
    (cx, cy), (ax, ay), ang = cv2.fitEllipse(hull)
    em = np.zeros((h, w), np.uint8); cv2.ellipse(em, ((cx, cy), (ax - 6, ay - 6), ang), 255, -1)
    ys, xs = np.nonzero(em); m = 6
    ok = xs.min() > m and ys.min() > m and xs.max() < w - m and ys.max() < h - m
    a = cv2.GaussianBlur(em, (0, 0), 1.2)
    rgba = cv2.cvtColor(img, cv2.COLOR_BGR2RGBA); rgba[..., 3] = a
    im = Image.fromarray(rgba); box = im.getbbox(); im = im.crop(box)
    im.save(f"lab/cuts/plate-{i:03d}.png")
    out[i] = {"ok": bool(ok), "size": list(im.size), "round": round(min(ax, ay) / max(ax, ay), 3)}
    t = Image.new("RGB", im.size, (0, 0, 0)); t.paste(im, (0, 0), im); t.thumbnail((300, 300))
    c = Image.new("RGB", (310, 330), (40, 40, 40)); c.paste(t, (5, 5))
    from PIL import ImageDraw; ImageDraw.Draw(c).text((6, 310), f"{i} ok={ok} r={out[i]['round']}", fill=(255, 255, 0))
    tiles.append(c)
sh = Image.new("RGB", (310 * 7, 330 * ((len(tiles) + 6) // 7)), (20, 20, 20))
for k, t in enumerate(tiles): sh.paste(t, ((k % 7) * 310, (k // 7) * 330))
sh.save("lab/check/plates.jpg", quality=86); print(json.dumps(out))
