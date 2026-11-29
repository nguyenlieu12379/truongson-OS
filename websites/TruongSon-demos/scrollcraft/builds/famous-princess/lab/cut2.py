"""Cutouts from their studio shoot (same marble as the hero plate): Clover menu photo of jollof rice and fish, and
the DoorDash header (whole tilapia with dodo and pepper sauce, yam fries). No AI fill, no generated pixels.
Run from the build folder after lab/cut.py: python lab/cut2.py [jollof|fish|fries]"""
import cv2, numpy as np, os, json, sys
from scipy import ndimage as ndi
sys.path.insert(0, "lab")
from cut import finish

J = "assets/source/studio/clover-jollof.jpg"
D = "assets/source/studio/dd-header.jpg"


def biggest(f, n=1):
    lab, k = ndi.label(f)
    if k == 0: return f
    sz = ndi.sum(f, lab, range(1, k + 1))
    return np.isin(lab, np.argsort(sz)[::-1][:n] + 1)


def jollof(img):
    h, w = img.shape[:2]
    hsv = cv2.cvtColor(cv2.GaussianBlur(img, (0, 0), 1.5), cv2.COLOR_BGR2HSV)
    S, V = hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    env = np.zeros((h, w), np.uint8)
    cv2.ellipse(env, ((727, 697), (1350, 655), 0), 1, -1)       # the plate, fitted by eye (its rim is wavy)
    e = env > 0
    m = np.full((h, w), cv2.GC_BGD, np.uint8)
    m[ndi.binary_dilation(e, iterations=24)] = cv2.GC_PR_BGD
    m[e] = cv2.GC_PR_FGD
    m[ndi.binary_erosion(e, iterations=26)] = cv2.GC_FGD
    food = ndi.binary_opening((S > 80) & (V > 60), iterations=3)
    food[:30] = False                                                # the black bar on top of the photo
    m[ndi.binary_dilation(food, iterations=18) & (m == cv2.GC_BGD)] = cv2.GC_PR_BGD
    m[food] = cv2.GC_FGD
    m[:24] = cv2.GC_BGD
    bg, fg = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(img, m, None, bg, fg, 8, cv2.GC_INIT_WITH_MASK)
    f = (m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)
    f = biggest(ndi.binary_opening(f, iterations=2))
    return ndi.binary_fill_holes(ndi.binary_closing(f, iterations=3))


def fish(img):
    """the whole tilapia, the dodo around it and the two pepper sauce cups; not the clear tray"""
    h, w = img.shape[:2]
    hsv = cv2.cvtColor(cv2.GaussianBlur(img, (0, 0), 1.5), cv2.COLOR_BGR2HSV)
    S, V = hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    roi = np.zeros((h, w), bool); roi[270:1000, 120:1345] = True
    food = roi & (((S > 70) & (V > 40)) | (V < 95))
    food = ndi.binary_opening(food, iterations=2)
    cups = np.zeros((h, w), np.uint8)
    cv2.ellipse(cups, ((286, 392), (262, 205), 0), 1, -1)          # top-left cup
    cv2.ellipse(cups, ((1225, 840), (282, 250), 0), 1, -1)        # front cup
    seed = food | (cups > 0)
    m = np.full((h, w), cv2.GC_BGD, np.uint8)
    m[ndi.binary_dilation(seed, iterations=22)] = cv2.GC_PR_BGD
    m[seed] = cv2.GC_PR_FGD
    m[ndi.binary_erosion(food, iterations=5)] = cv2.GC_FGD
    m[ndi.binary_erosion(cups > 0, iterations=14)] = cv2.GC_FGD
    bg, fg = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(img, m, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
    f = (m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)
    f = ndi.binary_fill_holes(ndi.binary_closing(f, iterations=6))
    # the clear tray shows as bright, colourless glass at the edges: cut it away (the cups are kept by their ellipses)
    cupk = ndi.binary_dilation(cups > 0, iterations=3)
    glass = (S < 40) & (V > 110) & ~cupk & ~ndi.binary_dilation(food, iterations=2)
    f = f & ~ndi.binary_dilation(glass, iterations=2)
    f = f & ~(np.arange(h)[:, None] > 975)
    f = biggest(ndi.binary_opening(f, iterations=4))
    return ndi.binary_fill_holes(ndi.binary_closing(f, iterations=3))


def fries(img):
    """the yam fries standing in their glass bowl: the fries only"""
    h, w = img.shape[:2]
    hsv = cv2.cvtColor(cv2.GaussianBlur(img, (0, 0), 1.5), cv2.COLOR_BGR2HSV)
    H, S, V = [hsv[..., i].astype(int) for i in range(3)]
    roi = np.zeros((h, w), bool); roi[330:820, 1350:1790] = True
    f0 = roi & (S > 55) & (H > 12) & (H < 35) & (V > 120)
    f0 = biggest(ndi.binary_opening(f0, iterations=3))
    m = np.full((h, w), cv2.GC_BGD, np.uint8)
    m[ndi.binary_dilation(f0, iterations=18)] = cv2.GC_PR_BGD
    m[f0] = cv2.GC_PR_FGD
    m[ndi.binary_erosion(f0, iterations=10)] = cv2.GC_FGD
    bg, fg = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(img, m, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
    f = (m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)
    f = biggest(ndi.binary_opening(f, iterations=2))
    return ndi.binary_fill_holes(ndi.binary_closing(f, iterations=3))


if __name__ == "__main__":
    which = sys.argv[1] if len(sys.argv) > 1 else "all"
    out = json.load(open("lab/cuts.json")) if os.path.exists("lab/cuts.json") else {}
    for n, src, fn in (("jollof", J, jollof), ("fish", D, fish)):
        if which not in ("all", n): continue
        img = cv2.imread(src)
        b, s = finish(n, src, img, fn(img)); out[n] = {"box": b, "size": list(s)}; print(n, b, s)
    json.dump(out, open("lab/cuts.json", "w"), indent=1)
