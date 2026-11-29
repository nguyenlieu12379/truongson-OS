# Sources

All from Famous Princess African Kitchen's own channels, saved 2026-11-29. Son answered "all defaults" (photos are Claude's call); picks are listed here for review.

| File | What | Source |
|---|---|---|
| google/gNNN.jpg | Owner photos (up to 2400px): soups in black clay pots, swallow, rice plates, moi moi, fish, flyers, storefront. NNN is the line number in `google-ids.txt` | Google Maps, Famous Princess Kitchen, "By owner" photos, fetched at `=s2400` |
| studio/clover-jollof.jpg | Jollof rice with fried fish in stew on a white plate (1500x1125), same marble studio shoot as g005. Cut whole (plate included) | Their Clover online menu, item "Jollof Rice with Meat Choice", cloverstatic.com/menu-assets/items/K2G5BPQWWSS52_1500x1125.jpeg |
| studio/dd-header.jpg | Whole tilapia with dodo and two cups of pepper sauce on a clear tray, yam fries beside (1888x1349). The fish, dodo and cups cut, not the tray | Their DoorDash store header, doordash-static.s3.amazonaws.com/media/store/header/215019.jpg |
| ig-avatar-shot.png | Their Instagram profile picture (logo), screen capture at 172px. Bar mark | instagram.com/thefpak |

Used on the page (see `lab/prep.py`, `lab/cut.py`):
- Hero plate cutout: g005 (pounded yam and egusi on a grey plate, studio shot). Whole plate in frame, nothing in front. Check: `lab/check/plate.jpg`, `lab/check/plate-edge.png`.
- Pounded yam cutout: g002 (the yam on its leaf). Check: `lab/check/yam.jpg`.
- Round crops: egusi g013, efo riro g002 (the pot only: the diner's arm in the full photo stays outside the crop), pounded yam g002, abula g024, white rice and stew g011, ofada rice g014, moi moi elewe g016. Check: `lab/check/circles.jpg`.
- Friday frame: g012 (fish with dodo and pepper sauce).
- Daily menu prices: g004 (their flyer). Not shown as an image.

Their other Clover item photos were not used: most look staged or generated (same props in every shot), not their own food.

Not used: flyers and notices with text (g004, g008, g021 to g023, g026 to g028), the dining room with guests (g006), the full g002 (a diner's arm), the catfish pepper soup photo (caption baked in, g019), low-res storefront (g001).
