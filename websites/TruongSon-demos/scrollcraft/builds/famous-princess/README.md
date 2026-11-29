# Famous Princess African Kitchen (Houston, TX)

Prospect demo for a Nigerian kitchen at 17036 W Little York Rd, Houston: swallow and soup, rice and stew, moi moi, pepper soup, day specials and catering. Built 2026-11-29 with `/site-building` (pre-build, scroll-craft, liquid glass). Lead #14.

**The pair.** One fixed stage, scroll only drives motion. Their pounded yam and egusi plate breathes in front of a giant bronze PRINCESS. Two round frames grow out of it: the egusi pot out of the bowl, the pounded yam out of the yam. They part and the swallow list sets in between. The swallow parks on the pot's rim while the pot rolls through egusi, efo riro and abula beside the soups list. Peak: the pot becomes the first dish of a round table, the yam steps into the middle, and five more dishes are served onto the ring from past the edges, each with its name and price; then the table turns. The dishes slide back out, the one on top grows into a tall frame of their Friday fish beside the day specials and catering. A WhatsApp thread rises over it (where, when, what to send) and the plate and the word come back.

- Brief, colour split, failure checks: `BRIEF.md`. Answers: `PREFS.md`. Facts and what to confirm: `RESEARCH.md`.
- Photos: their Google owner photos. Sources: `assets/source/SOURCES.md`.
- Cutouts: `lab/cut.py` (check sheets in `lab/check/`), then `lab/prep.py` exports every web image, the round crops and `lab/sizes.json`.
- Markup: `lab/make_html.py` writes `index.html` (bump `V` there on every change to `site.css` or `site.js`).
- Colours from their Instagram avatar: off-white ground, bronze #7A4B1E (the PRINCESS letters: word, prices), red #C3312E (the ring: CTA only).
- CTA: Order on WhatsApp (832) 419-5670, prefilled "pounded yam and egusi for pickup". Call (281) 815-5443.
- Jump to a moment: `?p=0.6`. Contact sheets: `python lab/shots.py <name> <w> <h> [dark] [p,p,...]` with the server running.

## Run

```
node .claude/skills/site-building/scripts/serve.mjs --root websites/TruongSon-demos/scrollcraft/builds/famous-princess --port 4520
```

Or `preview_start` with the `famous-princess` entry in `.claude/launch.json`.

## Checked

- Headless Chrome: 1440x860 light and dark, 1280x680, 390x844, 320x640. Every scene and the in-between frames, no page errors, no sideways scroll. Sheets in `lab/sheet-*.jpg`.
- Liquid glass `verify.cjs`: ball, lens, toggle, reload, click-through, touch all pass.
- Not checked: a real phone, Safari and Firefox fallbacks. At 320px two table tags touch while the table turns.

## To confirm with the owner
- Prices are from their in-store daily-menu flyer (undated); Clover online prices are higher.
- Hours: IG says Tue to Fri 2pm to 9pm, Sat to 10pm; Clover says Tue to Sat 2pm to 10pm.
- WhatsApp 832-419-5670 for orders, phone 281-815-5443.
- Dish names on the photos (read from the food and their captions).
