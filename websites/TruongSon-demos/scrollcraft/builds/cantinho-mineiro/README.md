# Cantinho Mineiro (Newark, NJ)

Prospect demo for a Brazilian comida mineira restaurant with two kitchens in the Ironbound: 174 Wilson Ave and 51 Niagara St. Buffet by the pound, churrasco, caldos and plates, every day 11 AM to 10 PM. Built 2026-11-29 with `/site-building` (pre-build, scroll-craft, liquid glass). Lead #13.

**The stove.** Their logo is a red pot over a wood fire, and so is the page. One fixed stage, scroll only drives motion. Their red pot of Mandioca com Carne sits in a mound of real coals in front of a giant red "Cantinho Mineiro". The name slides apart and the pot glides left with its fire for the caldos list. Peak: the pot lifts off and the coals rise and spread until the whole screen is their churrasqueira (the strip was always a window onto that photo). The fire shrinks into the first pan of a ribbon of their buffet trays; the ribbon ends in three plates that step up beside the à la carte list. The coals come back up from the bottom, the pot drops onto them, and the two kitchens close the page.

- Brief, colour split, failure checks, fingerprint gate: `BRIEF.md`. Answers: `PREFS.md`. Facts and what to confirm: `RESEARCH.md`.
- Photos: their Instagram only. Sources: `assets/source/SOURCES.md`.
- Cutout: `lab/cut.py` (check sheets `lab/check/pot*.jpg`), then `lab/prep.py` exports every web image and `lab/sizes.json`.
- Markup: `lab/make_html.py` writes `index.html` (bump `V` there on every change to `site.css` or `site.js`).
- Colours from their Instagram avatar: off-white ground, pot red #B81D2B (name, headings, prices), gold ring #D9A845 (CTA only).
- Jump to a moment: `?p=0.45`. Contact sheets: `python lab/shots.py <name> <w> <h> [dark] [p,p,...]` with the server running.

## S pass (2026-11-29, after Son ranked it A)

Learned from the S builds (Tardes Caleñas, CB Bakery, Cardamom): the list drives the picture, labels are pinned to real food, real pieces drift through blank space, the close carries the logo.
- Soups: three of their real pots take turns on the coals (Mandioca com carne, then Caldo de feijão, then Macarrão com frango). The one on the fire lifts straight up, the next drops in, its row lights in the list and a tag pinned at its rim names it with the price.
- Peak: tags pinned to the picanha and the coals in the fire photo (kept off the copy).
- Buffet trays carry captions; the three plates carry name and price.
- Two lime halves from their noodle soup photo drift through each scene's blank space (hero, soups, buffet, plates, close).
- Close: their avatar beside the open-now pill, and the Google rating.

## Run

```
node .claude/skills/site-building/scripts/serve.mjs --root websites/TruongSon-demos/scrollcraft/builds/cantinho-mineiro --port 4523
```

Or `preview_start` with the `cantinho-mineiro` entry in `.claude/launch.json`.

## Checked

- Headless Chrome: 1440x900 light and dark, 1280x680, 390x844, 360x640, reduced motion, plus a dense sheet of the in-between frames (no pops). No page errors, no sideways scroll. Sheets in `lab/sheet-*.jpg`.
- Liquid glass `verify.cjs`: ball, lens, toggle, reload, click-through, touch all pass.
- Not checked: a real phone, Safari and Firefox.
- No drifting cutouts: the pot is the only dish that could be cut whole (every plate touches its photo's edge).

## To confirm with the owner
- WhatsApp (862) 298-1264 is from our lead list, not seen on their Instagram. Confirm before the call.
- Phone: bio says 973-323-9370, Google says 973-323-9372 (page uses Google).
- Hero dish name (Mandioca com Carne), soup prices ($7 / $10 from their in-store menu; Uber Eats says $10), plate prices from Uber Eats.
