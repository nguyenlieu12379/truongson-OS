"""Cut Famous Princess's food out of their own Google owner photos (no AI fill, no generated pixels).
plate: g005, pounded yam and the egusi bowl on a grey plate, studio shot on white marble. GrabCut from a rect,
       the plate's rim pinned with a fitted ellipse.
yam:   g002, the pounded yam on its leaf: a white ball on green, cut on brightness + low saturation.
Run from the build folder: python lab/cut.py
Writes lab/cuts/<name>.png and check sheets lab/check/<name>.jpg (original, on white, black, the site ground)."""
import cv2, numpy as np, os, json, sys
from scipy import ndimage as ndi
from PIL import Image

GROUND = (246, 245, 241)


BOWL = [(372, 265), (390, 212), (420, 165), (462, 128), (520, 106), (575, 101), (612, 106), (632, 113), (664, 118),
        (700, 148), (748, 180), (790, 198), (808, 214), (808, 238), (822, 262), (829, 295), (824, 340), (808, 395),
        (776, 445), (730, 482), (672, 506), (606, 514), (546, 510), (492, 490), (448, 456), (410, 405), (384, 340)]
YAM = [(104, 345), (116, 296), (146, 262), (190, 243), (250, 236), (312, 243), (356, 258), (378, 290), (394, 340),
       (396, 410), (386, 462), (356, 506), (312, 534), (268, 542), (228, 532), (196, 500), (170, 466), (138, 456),
       (112, 430), (102, 390)]


def plate(img):
    h, w = img.shape[:2]
    # the plate: GrabCut in a band around a fitted ellipse (its rim is wavy, so the band is wide)
    env = np.zeros((h, w), np.uint8)
    cv2.ellipse(env, ((505, 436), (732, 520), -1), 1, -1)
    e = env > 0
    m = np.full((h, w), cv2.GC_BGD, np.uint8)
    m[ndi.binary_dilation(e, iterations=22)] = cv2.GC_PR_BGD
    m[e] = cv2.GC_PR_FGD
    m[ndi.binary_erosion(e, iterations=24)] = cv2.GC_FGD
    bowl = np.zeros((h, w), np.uint8); cv2.fillPoly(bowl, [np.array(BOWL, np.int32)], 1)
    yam = np.zeros((h, w), np.uint8); cv2.fillPoly(yam, [np.array(YAM, np.int32)], 1)
    m[(bowl > 0) | (yam > 0)] = cv2.GC_FGD
    bg, fg = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(img, m, None, bg, fg, 8, cv2.GC_INIT_WITH_MASK)
    f = (m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)
    f = ndi.binary_opening(f, iterations=2)
    lab, k = ndi.label(f); sz = ndi.sum(f, lab, range(1, k + 1))
    f = lab == (np.argmax(sz) + 1)
    return ndi.binary_fill_holes(ndi.binary_closing(f, iterations=3))


YAMG = [(1560, 800), (1580, 762), (1650, 752), (1730, 760), (1810, 788), (1900, 815), (2000, 845), (2100, 870),
        (2180, 905), (2240, 955), (2272, 1040), (2275, 1140), (2262, 1170), (2320, 1192), (2352, 1222), (2300, 1262),
        (2200, 1292), (2100, 1332), (2000, 1368), (1900, 1392), (1800, 1386), (1720, 1340), (1650, 1262),
        (1600, 1150), (1560, 1050), (1520, 950), (1500, 885), (1520, 840)]


def yam(img):
    h, w = img.shape[:2]
    poly = np.zeros((h, w), np.uint8); cv2.fillPoly(poly, [np.array(YAMG, np.int32)], 1); P = poly > 0
    m = np.full((h, w), cv2.GC_BGD, np.uint8)
    m[ndi.binary_dilation(P, iterations=30)] = cv2.GC_PR_BGD
    m[P] = cv2.GC_PR_FGD
    m[ndi.binary_erosion(P, iterations=30)] = cv2.GC_FGD
    bg, fg = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(img, m, None, bg, fg, 8, cv2.GC_INIT_WITH_MASK)
    f = (m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)
    lab, k = ndi.label(f); sz = ndi.sum(f, lab, range(1, k + 1))
    f = lab == (np.argmax(sz) + 1)
    return ndi.binary_fill_holes(ndi.binary_closing(ndi.binary_opening(f, iterations=3), iterations=4))


def finish(name, src, img, fg, blur=1.6):
    a = (fg * 255).astype(np.uint8)
    a = cv2.GaussianBlur(a, (0, 0), blur)
    a = np.clip((a.astype(int) - 128) * 3 + 128, 0, 255).astype(np.uint8)
    a = cv2.erode(a, np.ones((3, 3), np.uint8), iterations=1)
    a = cv2.GaussianBlur(a, (0, 0), 0.8)
    rgba = cv2.cvtColor(img, cv2.COLOR_BGR2RGBA); rgba[..., 3] = a
    im = Image.fromarray(rgba); box = im.getbbox(); im = im.crop(box)
    os.makedirs("lab/cuts", exist_ok=True); os.makedirs("lab/check", exist_ok=True)
    im.save(f"lab/cuts/{name}.png")
    tiles = [Image.open(src).convert("RGB").crop(box)]
    for bg in ((255, 255, 255), (0, 0, 0), GROUND, (15, 13, 11)):
        t = Image.new("RGB", im.size, bg); t.paste(im, (0, 0), im); tiles.append(t)
    sheet = Image.new("RGB", (im.width * 5 + 40, im.height), (128, 128, 128))
    for j, t in enumerate(tiles): sheet.paste(t, (j * (im.width + 10), 0))
    sheet.thumbnail((2200, 700)); sheet.save(f"lab/check/{name}.jpg", quality=88)
    return list(box), im.size


if __name__ == "__main__":
    which = sys.argv[1] if len(sys.argv) > 1 else "all"
    out = json.load(open("lab/cuts.json")) if os.path.exists("lab/cuts.json") else {}
    for n, src, fn in (("plate", "assets/source/google/g005.jpg", plate), ("yam", "assets/source/google/g002.jpg", yam)):
        if which not in ("all", n): continue
        img = cv2.imread(src)
        b, s = finish(n, src, img, fn(img)); out[n] = {"box": b, "size": list(s)}; print(n, b, s)
    json.dump(out, open("lab/cuts.json", "w"), indent=1)
