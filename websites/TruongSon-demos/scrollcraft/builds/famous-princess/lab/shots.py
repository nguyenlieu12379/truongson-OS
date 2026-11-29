"""Screenshot the page at scroll positions and build a contact sheet.
python lab/shots.py <name> <w> <h> [dark] [p,p,p...]   (server on :4520)"""
import sys, asyncio, os
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
name, W, H = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
dark = 'dark' in sys.argv[4:]
_pp = [a for a in sys.argv[4:] if a[:1] in '.0123456789']
P = [float(x) for x in _pp[0].split(',')] if _pp else [0, .07, .1, .13, .2, .27, .31, .36, .4, .45, .49, .52, .55, .59, .63, .68, .72, .78, .81, .84, .88, .91, .94, .97, 1]
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome', args=['--disable-features=PointerLockOptions'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, color_scheme='dark' if dark else 'light', reduced_motion=os.environ.get('RM','no-preference'), device_scale_factor=1, has_touch=W < 760, is_mobile=W < 760)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:4520/', wait_until='networkidle'); await pg.wait_for_timeout(800)
        os.makedirs(f'lab/shots/{name}', exist_ok=True); files = []
        for p in P:
            await pg.evaluate(f'scrollTo(0, {p} * (document.documentElement.scrollHeight - innerHeight))')
            await pg.wait_for_timeout(1300)
            f = f'lab/shots/{name}/{p:.3f}.png'; await pg.screenshot(path=f); files.append((p, f))
        sw = await pg.evaluate('document.documentElement.scrollWidth - innerWidth')
        print('errors', errs, 'sideways', sw)
        await b.close()
    C = min(5, len(files)); tw = 420 if W > H else 240; th = int(tw * H / W)
    rows = (len(files) + C - 1) // C
    sh = Image.new('RGB', (C * tw, rows * th), 'white'); d = ImageDraw.Draw(sh)
    for i, (p, f) in enumerate(files):
        im = Image.open(f).convert('RGB'); im.thumbnail((tw, th)); x, y = (i % C) * tw, (i // C) * th
        sh.paste(im, (x, y)); d.rectangle([x, y, x + 44, y + 16], fill='black'); d.text((x + 3, y + 2), f'{p:.3f}', fill='yellow')
    sh.save(f'lab/sheet-{name}.jpg', quality=82)
asyncio.run(main())
