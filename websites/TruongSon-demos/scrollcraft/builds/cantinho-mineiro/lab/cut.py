"""Cut Cantinho Mineiro's red pot out of their own photo (assets/source/ig/011.jpg). No AI fill, no generated pixels.
The pot is crimson (hue ~176-2), their table is orange-red wood (hue ~5-12), the napkin is white.
Seeds: the soup inside the rim and crimson pixels inside a hand-placed hull are pot; everything outside the hull,
white napkin and wood-hued pixels are background. GrabCut refines the edge. Holes filled, rim smoothed.
Run from the build folder: python lab/cut.py   (writes lab/cuts/pot.png and lab/check/pot.jpg)"""
import cv2, numpy as np, json
from scipy import ndimage as ndi
from PIL import Image

GROUND = (246, 245, 242)
img = cv2.imread("assets/source/ig/011.jpg"); h, w = img.shape[:2]
hsv = cv2.cvtColor(cv2.GaussianBlur(img, (0, 0), 1.2), cv2.COLOR_BGR2HSV)
H, S, V = [hsv[..., i].astype(int) for i in range(3)]
hull = np.zeros((h, w), np.uint8)
cv2.ellipse(hull, ((596, 628), (800, 790), 0), 255, -1)                 # body + rim, generous
cv2.ellipse(hull, ((330, 330), (300, 250), 40), 255, -1)                # top-left handle
cv2.ellipse(hull, ((865, 935), (300, 240), 35), 255, -1)                # bottom-right handle
inside = np.zeros((h, w), np.uint8); cv2.ellipse(inside, ((596, 628), (600, 590), 0), 255, -1)   # soup
m = np.full((h, w), cv2.GC_BGD, np.uint8)
m[hull > 0] = cv2.GC_PR_BGD
crimson = ((H >= 170) | (H <= 2)) & (S > 140) & (V > 50)
m[(hull > 0) & crimson] = cv2.GC_PR_FGD
m[(hull > 0) & ndi.binary_erosion(crimson, iterations=3)] = cv2.GC_FGD
m[inside > 0] = cv2.GC_FGD
white = (S < 45) & (V > 170)
wood = (H >= 4) & (H <= 14) & (S > 100) & (V < 140)
m[(hull > 0) & white & (inside == 0)] = cv2.GC_BGD
m[(hull > 0) & ndi.binary_erosion(wood, iterations=2) & (inside == 0)] = cv2.GC_PR_BGD
bg, fg = np.zeros((1, 65)), np.zeros((1, 65))
cv2.grabCut(img, m, None, bg, fg, 8, cv2.GC_INIT_WITH_MASK)
F = (m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)
F = ndi.binary_opening(F, iterations=2)
lab, k = ndi.label(F); F = lab == lab[628, 596]
# the body is round: fit an ellipse to what GrabCut found away from the handles
hz = np.zeros((h, w), np.uint8)
cv2.ellipse(hz, ((330, 330), (330, 290), 40), 255, -1); cv2.ellipse(hz, ((865, 935), (330, 280), 35), 255, -1)
cnts, _ = cv2.findContours((F & (hz == 0)).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
el = cv2.fitEllipse(cv2.convexHull(max(cnts, key=cv2.contourArea))); print("body", el)
body = np.zeros((h, w), np.uint8); cv2.ellipse(body, el, 255, -1)
# the handles are loops: traced by hand on the photo (outer edge minus the hole), so the wood never sneaks in
P = lambda pts: np.array(pts, np.int32)
outer = np.zeros((h, w), np.uint8); hole = np.zeros((h, w), np.uint8)
cv2.fillPoly(outer, [P([(247,392),(241,350),(249,322),(268,292),(298,262),(335,253),(372,254),(405,264),(430,280),(445,292),(470,300),(420,380),(300,420),(262,422)])], 255)
cv2.fillPoly(hole, [P([(284,392),(280,360),(286,330),(304,306),(335,295),(370,295),(402,301),(430,312),(400,360),(310,400)])], 255)
cv2.fillPoly(outer, [P([(705,992),(750,1010),(800,1027),(850,1040),(890,1035),(930,1017),(960,995),(977,965),(982,925),(975,890),(957,845),(945,815),(937,802),(900,790),(700,980)])], 255)
cv2.fillPoly(hole, [P([(725,955),(775,965),(825,980),(875,987),(915,982),(937,960),(945,925),(940,885),(927,850),(920,830),(875,820),(725,910)])], 255)
hd = (outer > 0) & (hole == 0) & (body == 0)
# inside the traced loops, drop napkin-white and wood-hued pixels so no fringe survives
hd &= ~((S < 70) & (V > 150)) & ~((H >= 4) & (H <= 16) & (S > 60))
hd = ndi.binary_opening(hd, iterations=1)
# specular highlights on the glaze are white too: put back any small gap fully inside the tube
gaps, n = ndi.label(~hd & (outer > 0) & (hole == 0) & (body == 0))
sizes = ndi.sum(np.ones_like(gaps), gaps, range(1, n + 1))
for j, sz in enumerate(sizes, 1):
    if sz < 600:
        g = gaps == j
        if ndi.binary_dilation(g, iterations=2)[(outer == 0)].sum() == 0: hd |= g
F = (body > 0) | hd
a = (F * 255).astype(np.uint8)
a = cv2.GaussianBlur(a, (0, 0), 2.0); a = np.clip((a.astype(int) - 128) * 3 + 128, 0, 255).astype(np.uint8)
a = cv2.erode(a, np.ones((3, 3), np.uint8), 1); a = cv2.GaussianBlur(a, (0, 0), 0.8)
rgba = cv2.cvtColor(img, cv2.COLOR_BGR2RGBA); rgba[..., 3] = a
im = Image.fromarray(rgba); box = im.getbbox(); im = im.crop(box); im.save("lab/cuts/pot.png")
tiles = [Image.open("assets/source/ig/011.jpg").convert("RGB").crop(box)]
for b in ((255, 255, 255), (0, 0, 0), GROUND, (35, 20, 18)):
    c = Image.new("RGB", im.size, b); c.paste(im, (0, 0), im); tiles.append(c)
sh = Image.new("RGB", (im.width * len(tiles) + 10 * len(tiles), im.height), (128, 128, 128))
for j, t in enumerate(tiles): sh.paste(t, (j * (im.width + 10), 0))
sh.thumbnail((2400, 700)); sh.save("lab/check/pot.jpg", quality=88)
json.dump({"pot": {"box": list(box), "size": list(im.size)}}, open("lab/cuts.json", "w"), indent=1)
print(box, im.size)
