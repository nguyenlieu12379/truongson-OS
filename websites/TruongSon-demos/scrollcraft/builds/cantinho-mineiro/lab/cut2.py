"""More of their own pieces: the bean soup pot (ig 050, GrabCut on the white napkin), the noodle soup bowl (ig 109,
ellipse on its rim) and two lime halves (ig 109, circles). Writes lab/cuts/<name>.png and lab/check/cut2.jpg"""
import cv2, numpy as np
from scipy import ndimage as ndi
from PIL import Image
def save(name, img, F, soft=1.0):
    a = (F * 255).astype(np.uint8); a = cv2.GaussianBlur(a, (0, 0), soft)
    rgba = cv2.cvtColor(img, cv2.COLOR_BGR2RGBA); rgba[..., 3] = a
    im = Image.fromarray(rgba); im = im.crop(im.getbbox()); im.save(f"lab/cuts/{name}.png"); return im
out = []
# bean soup: brown glazed pot with two loop handles on a white napkin, toast beside it
img = cv2.imread("assets/source/ig/050.jpg"); h, w = img.shape[:2]
hsv = cv2.cvtColor(cv2.GaussianBlur(img, (0, 0), 1.2), cv2.COLOR_BGR2HSV); H, S, V = [hsv[..., i].astype(int) for i in range(3)]
hull = np.zeros((h, w), np.uint8)
cv2.ellipse(hull, ((552, 418), (730, 700), 0), 255, -1)
cv2.ellipse(hull, ((165, 410), (150, 330), 0), 255, -1); cv2.ellipse(hull, ((935, 505), (150, 320), 0), 255, -1)
soup = np.zeros((h, w), np.uint8); cv2.ellipse(soup, ((548, 400), (560, 520), 0), 255, -1)
m = np.full((h, w), cv2.GC_BGD, np.uint8); m[hull > 0] = cv2.GC_PR_BGD
glaze = (H <= 22) & (S > 120) & (V > 25) & (V < 200)
m[(hull > 0) & glaze] = cv2.GC_PR_FGD; m[(hull > 0) & ndi.binary_erosion(glaze, iterations=3)] = cv2.GC_FGD; m[soup > 0] = cv2.GC_FGD
m[(hull > 0) & (soup == 0) & (((S < 50) & (V > 165)) | ((H >= 12) & (H <= 28) & (S > 50) & (S < 150) & (V > 170)))] = cv2.GC_BGD
bg, fg = np.zeros((1, 65)), np.zeros((1, 65)); cv2.grabCut(img, m, None, bg, fg, 8, cv2.GC_INIT_WITH_MASK)
F = (m == 1) | (m == 3); F = ndi.binary_opening(F, iterations=2); lab, _ = ndi.label(F); F = lab == lab[400, 548]
F = ndi.binary_closing(F, iterations=3)
# the body is round: ellipse fitted away from the handles, filled (the pale inner rim is pot, not napkin)
hz = np.zeros((h, w), np.uint8); cv2.ellipse(hz, ((150, 410), (190, 380), 0), 255, -1); cv2.ellipse(hz, ((950, 505), (190, 380), 0), 255, -1)
cnts, _ = cv2.findContours((F & (hz == 0)).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
el = cv2.fitEllipse(cv2.convexHull(max(cnts, key=cv2.contourArea))); print("feijao body", el)
body = np.zeros((h, w), np.uint8); cv2.ellipse(body, (el[0], (el[1][0] - 8, el[1][1] - 8), el[2]), 255, -1)
hd = F & (hz > 0) & (body == 0) & glaze
hd = ndi.binary_opening(hd, iterations=2); hd = ndi.binary_closing(hd, iterations=2)
lab2, _ = ndi.label(hd | (body > 0)); F = lab2 == lab2[400, 548]
out.append(save("pot-feijao", img, F))
# noodle soup: white bowl on a white saucer, cut on the bowl's rim
img = cv2.imread("assets/source/ig/109.jpg"); h, w = img.shape[:2]
F = np.zeros((h, w), np.uint8); cv2.ellipse(F, ((651, 529), (588, 582), 0), 255, -1); out.append(save("bowl-macarrao", img, F > 0, 1.3))
for nm, (cx, cy, r) in (("lime1", (602, 901, 84)), ("lime2", (781, 873, 77))):
    F = np.zeros((h, w), np.uint8); cv2.circle(F, (cx, cy), r, 255, -1); out.append(save(nm, img, F > 0, 1.2))
tiles = []
for im in out:
    for b in ((255, 255, 255), (0, 0, 0)):
        c = Image.new("RGB", im.size, b); c.paste(im, (0, 0), im); c.thumbnail((360, 360)); tiles.append(c)
sh = Image.new("RGB", (370 * 4, 370 * 2), (128, 128, 128))
for k, t in enumerate(tiles): sh.paste(t, ((k % 4) * 370, (k // 4) * 370))
sh.save("lab/check/cut2.jpg", quality=86); print([im.size for im in out])
