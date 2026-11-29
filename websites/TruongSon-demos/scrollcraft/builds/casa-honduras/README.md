# Casa Honduras (Houston, TX)

Prospect demo for a Honduran restaurant at 9621 Bissonnet St, Houston: breakfast from 7am, baleadas, platos típicos, soup every day, pescado frito, open late, football on the big screens. Built 2026-11-29 with `/site-building` (pre-build, scroll-craft, liquid glass). Lead #15.

**The menu.** One fixed stage holding one object: their fold-out menu, five paper panels on hinges. Their whole fried fish lies across a giant blue "Honduras". The closed menu grows out from behind it and the fish lands on the cover. The menu opens like real paper (the folded rest flips over each new panel): breakfast and baleadas, then platos típicos and sopas, 16 dishes with prices. The panels are big and the camera pans along the open menu. Their coffee mug, avocado and two lime wedges (real cutouts) drift behind the menu from scene to scene, filling the margins without covering it. The open menu turns over in one piece to this week: 2 pollos con tajadas $18 (Mon to Fri), $1 Tacos Tuesday, every match on the big screens, Sunday soups. It folds shut onto its back cover (hours, address, call, order) and the word and the fish come back. On phones the hinges run horizontally and the camera pans down the menu.

- Brief, colour split, failure checks: `BRIEF.md`. Answers: `PREFS.md`. Facts and what to confirm: `RESEARCH.md`.
- Photos: their Facebook and Google owner photos, cropped clear of their logo stamp. Sources: `assets/source/SOURCES.md`.
- Cutouts: `lab/cut.py` (the fish) and `lab/cut_items.py` (mug, avocado, limes), check sheets in `lab/check/`, then `lab/prep.py` exports every web image and `lab/sizes.json`.
- Markup: `lab/make_html.py` writes `index.html` (bump `V` there on every change to `site.css` or `site.js`).
- Colours from their logo: off-white ground, Honduras blue #173F7A (word, type, the menu's covers), logo orange #EE6A1F (CTA only).
- CTA: Order on WhatsApp (832) 879-0260, the number on their posts, menu and Google.
- Jump to a moment: `?p=0.5`. Contact sheets: `python lab/shots.py <name> <w> <h> [light|dark] [p,p,...]` with the server running.

## Run

```
node .claude/skills/site-building/scripts/serve.mjs --root websites/TruongSon-demos/scrollcraft/builds/casa-honduras --port 4521
```

Or `preview_start` with the `casa-honduras` entry in `.claude/launch.json`.

## Checked

- Rank A (Son, 2026-11-29), after the menu was made bigger with the drifting items around it.
- Headless Chrome: 1920x1080 dark, 1440x860, 1280x680, 390x844, 320x640. Every scene and in-between frames, no page errors, no sideways scroll. Sheets in `lab/sheet-*.jpg`.
- Liquid glass `verify.cjs`: ball, lens, toggle, reload, click-through, touch, no errors all pass.
- Not checked: a real phone, Safari and Firefox fallbacks.

## To confirm with the owner
- Hours: Facebook says every day 7am to 11:30pm; Google says Mon to Thu 7am to 11pm, Fri to Sun 7am to midnight. The page uses Google's.
- Prices come from an undated customer photo of their printed menu.
- WhatsApp orders on (832) 879-0260 (same as the phone).
- Google rating is 3.6 (313 reviews): the page shows a real quote, not the stars.
