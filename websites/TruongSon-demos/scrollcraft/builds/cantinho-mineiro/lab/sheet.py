import sys, os
from PIL import Image, ImageDraw, ImageFont
src, out, cell, cols = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
ids = [int(x) for x in sys.argv[5].split(',')]
rows = (len(ids)+cols-1)//cols
sheet = Image.new('RGB', (cols*cell, rows*cell), (20,20,20))
d = ImageDraw.Draw(sheet)
f = ImageFont.truetype('arial.ttf', max(14, cell//12))
for k, i in enumerate(ids):
    im = Image.open(os.path.join(src, f'{i:03d}.jpg')).convert('RGB')
    w, h = im.size
    im.thumbnail((cell-4, cell-4))
    x, y = (k%cols)*cell, (k//cols)*cell
    sheet.paste(im, (x+(cell-im.width)//2, y+(cell-im.height)//2))
    t = f'{i} {w}x{h}'
    d.rectangle([x, y, x+len(t)*cell//22+6, y+cell//11], fill=(255,230,0))
    d.text((x+3, y+1), t, fill=(0,0,0), font=f)
sheet.save(out, quality=85)
