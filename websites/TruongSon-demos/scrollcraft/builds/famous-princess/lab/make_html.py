# Writes index.html. Bump V on every change to site.css or site.js.
# Run from the build folder: python lab/make_html.py
import json
from urllib.parse import quote

V = 9
MSG = "Hi Princess! I'd like pounded yam and egusi for pickup, please."
WA = "https://wa.me/18324195670?text=" + quote(MSG)
CALL = "tel:+12818155443"
MAP = "https://www.google.com/maps/search/?api=1&query=" + quote("Famous Princess Kitchen, 17036 W Little York Rd, Houston, TX 77084")
ICON = ('<svg class="wa" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2a8.7 8.7 0 0 0-7.5 13.2L3.3 20.8l4.5-1.2A8.7 8.7 0 1 0 12 3.2Z" '
        'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle class="d d1" cx="8.4" cy="12" r="1.15"/>'
        '<circle class="d d2" cx="12" cy="12" r="1.15"/><circle class="d d3" cx="15.6" cy="12" r="1.15"/></svg>')
head = open("lab/head.html", encoding="utf-8").read()
S = json.load(open("lab/sizes.json"))

word = "".join(f'<span class="ch">{c}</span>' for c in "PRINCESS")

SWALLOW = [("Pounded yam", "iyan olodo, with your soup", "$36.99"),
           ("Amala", "abula combo", "$26.99"),
           ("Semo", "with your soup", "$26.99"),
           ("Poundo", "yam flour, with your soup", "$26.99")]
SOUPS = [("Egusi", "melon seed soup", "$15.99"),
         ("Efo riro", "vegetable soup", "$15.99"),
         ("Ogbono", "draw soup", "$15.99"),
         ("Seafood okra", "okro with seafood", "$15.99"),
         ("Ewedu", "jute leaf soup", "$15.99"),
         ("Gbegiri", "bean soup", "$15.99")]
rows = lambda L: "\n".join(f'        <li><span class="n"><b>{n}</b><small>{d}</small></span><span class="p">{p}</span></li>' for n, d, p in L)

# the round table: key, name, price (dish 0 is the soup pot that carried the soups scene)
TABLE = [("abula", "Abula", "amala, ewedu, gbegiri", "$26.99"),
         ("egusi", "Egusi and assorted", "with a swallow", "$22.99"),
         ("rice", "White rice and stew", "dodo and egg", "$26.99"),
         ("moimoi", "Moi moi elewe", "steamed in leaves", "$5.99"),
         ("ofada", "Ofada rice", "with ofada stew", "$33.99"),
         ("efo", "Efo riro", "with a swallow", "$22.99")]
dish_html = "\n".join(
    f'    <div class="dish" data-i="{i}"><div class="disc"><img src="assets/{k}.webp" alt="{n}, {d}" decoding="async"></div>'
    f'<p class="tag"><b>{n}</b><span>{p}</span></p></div>' for i, (k, n, d, p) in enumerate(TABLE) if i > 0)

PINS = {
    "h": [("yam", 0.194, 0.47, "Pounded yam", "iyan, pounded fresh", -0.3, -0.42, 1),
          ("egusi", 0.5, 0.39, "Egusi", "melon seed soup", 0.02, -0.5, 1),
          ("meat", 0.79, 0.26, "Assorted meat", "in the soup", 0.33, -0.2, 0)],
    "j": [("rice", 0.6, 0.3, "Jollof rice", "$26.99", 0.22, -0.36, 1),
          ("stew", 0.24, 0.42, "Fish, fried then stewed", "", -0.08, 0.62, 0)],
    "f": [("tilapia", 0.34, 0.5, "Peppered tilapia", "whole fish", -0.16, 0.58, 0),
          ("dodo", 0.78, 0.2, "Dodo", "$3.99 a plate", 0.08, -0.36, 1),
          ("sauce", 0.88, 0.78, "Pepper sauce", "on the side", 0.1, 0.4, 0)],
}
pin_html = lambda g: "\n".join(
    f'    <p class="pin" data-g="{g}" data-fx="{fx}" data-fy="{fy}" data-dx="{dx}" data-dy="{dy}" data-m="{m}"><i class="dot"></i><i class="ln"></i>'
    f'<span class="pill"><b>{n}</b>{f"<span>{d}</span>" if d else ""}</span></p>' for k, fx, fy, n, d, dx, dy, m in PINS[g])

RICE = [("Jollof rice", "$26.99"), ("White rice and stew", "$26.99"), ("Ofada rice", "$33.99"),
        ("Goat meat pepper soup", "$27.99"), ("Dodo, a plate", "$3.99"), ("Puff puff, each", "$1.00")]
rice_rows = "\n".join(f'        <li><b>{n}</b><span class="p">{p}</span></li>' for n, p in RICE)

DAYS = [("Wed", "Wednesday", "Egusi ijebu and eba", "$35.99"),
        ("Thu", "Thursday", "Catfish pepper soup", "$34.99"),
        ("Fri", "Friday", "Lalale Friday: catfish, tilapia and croaker", "$75.99"),
        ("Sat", "Saturday", "Yam porridge (asaro), fried rice", "$33.99")]
day_html = "\n".join(f'        <li data-d="{d}"><b>{d}<span class="sr">{full}</span></b><span class="n">{n}</span><span class="p">{p}</span></li>' for d, full, n, p in DAYS)

html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#F6F5F1">
<title>Famous Princess African Kitchen · Nigerian food in Houston</title>
<meta name="description" content="Nigerian kitchen at 17036 W Little York Rd, Houston. Pounded yam, amala and egusi, efo riro, ofada rice, moi moi, pepper soup and catering. Tuesday to Saturday from 2pm. Order on WhatsApp.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Antonio:wght@500;600;700&family=Figtree:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="assets/plate.webp">
{head}
<link rel="stylesheet" href="liquid-glass.css?v={V}">
<link rel="stylesheet" href="site.css?v={V}">
</head>
<body>
<header class="bar" id="bar">
  <a class="mark" href="#top" aria-label="Famous Princess African Kitchen"><img class="av" src="assets/avatar.webp" alt="" width="160" height="160"><b>Princess</b><i>African Kitchen</i></a>
  <div class="bar-end">
    <a class="cta" id="cta" href="{WA}" target="_blank" rel="noopener">{ICON}<span class="lbl">Order<span class="opt"> on WhatsApp</span></span></a>
    <button class="lg-theme-btn" type="button" aria-pressed="false" aria-label="Dark mode">
      <svg class="lg-i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
      <svg class="lg-i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
    </button>
  </div>
</header>

<main id="top">
  <div class="stage" id="stage">
    <h1 class="sr">Famous Princess African Kitchen, Nigerian food in Houston, TX</h1>
    <p class="w-top" id="wTop" aria-hidden="true">Famous</p>
    <p class="word" id="word" aria-hidden="true">{word}<i class="bl"></i></p>
    <p class="w-bot" id="wBot" aria-hidden="true">African Kitchen</p>

    <div class="hero-l" id="heroL">
      <p class="lead">Nigerian home cooking in West Houston.</p>
      <p class="sub">Swallow and soup, rice and stew, pepper soup and moi moi. Tuesday to Saturday from 2pm.</p>
    </div>
    <dl class="hero-r" id="heroR">
      <div><dt>Today</dt><dd class="open-now">Tue to Sat from 2pm</dd></div>
      <div><dt>Google</dt><dd>4.0 from 666 reviews</dd></div>
      <div><dt>Call</dt><dd><a href="{CALL}">(281) 815-5443</a></dd></div>
    </dl>

    <i class="plate-sh" id="plateSh"></i>
    <img class="plate" id="plate" src="assets/plate.webp" width="{S['plate'][0]}" height="{S['plate'][1]}" alt="Pounded yam beside a bowl of egusi with assorted meat, on a grey plate">
    <div class="plate-copy" id="plateCopy">
      <h2>Pounded yam and <em>egusi.</em></h2>
      <p>The plate people drive across Houston for. Pounded fresh, served with the soup and assorted meat. <b class="pr">$36.99</b></p>
    </div>
{pin_html("h")}
    <img class="drift" id="drift" src="assets/yam.webp" width="{S['yam'][0]}" height="{S['yam'][1]}" alt="" aria-hidden="true">

    <figure class="circ" id="cA"><img src="assets/egusi.webp" alt="Egusi with assorted meat in a black clay pot"><img src="assets/efo.webp" alt="Efo riro with assorted meat"><img src="assets/abula.webp" alt="Abula: amala under ewedu, gbegiri and stew"></figure>
    <figure class="circ" id="cB"><img src="assets/yamc.webp" alt="Pounded yam on a leaf"></figure>
    <p class="plus" id="plus" aria-hidden="true">+</p>

    <section class="list" id="swal" aria-label="Swallow">
      <h2>Pick a <em>swallow.</em></h2>
      <p class="note">Every swallow comes with egusi, vegetable or seafood okro.</p>
      <ol>
{rows(SWALLOW)}
      </ol>
    </section>

    <section class="list" id="soups" aria-label="Soups and stews">
      <h2>Then the <em>soup.</em></h2>
      <p class="note">$15.99 on its own, $22.99 with a swallow.</p>
      <ol>
{rows(SOUPS)}
      </ol>
      <p class="stews"><b>Stews, $15.99:</b> ayamashe, red ofada stew, goat meat, assorted buka, croaker fish. <b>Dodo</b> $3.99 a plate, <b>puff puff</b> $1.</p>
    </section>

    <p class="tag tag0" id="tag0"><b>{TABLE[0][1]}</b><span>{TABLE[0][3]}</span></p>
    <div class="table" id="table">
{dish_html}
    </div>
    <img class="hub" id="hub" src="assets/yam.webp" width="{S['yam'][0]}" height="{S['yam'][1]}" alt="Pounded yam, the swallow, in the middle of the table">
    <i class="hub-sh" id="hubSh"></i>

    <div class="peak-copy" id="peakCopy">
      <h2>Swallow in the <em>middle.</em> Everything else around it.</h2>
      <p>Soups in black clay pots, rice and stew, moi moi in leaves. Order a few and share.</p>
      <blockquote class="quote"><p>&ldquo;This is legit the best Amala joint in the entire United States.&rdquo;</p><cite>Josh Eniola, Google review</cite></blockquote>
    </div>

    <i class="cut-sh" id="jollofSh"></i>
    <img class="cut" id="jollof" src="assets/jollof.webp" width="{S['jollof'][0]}" height="{S['jollof'][1]}" alt="Jollof rice with fried fish in stew, on a white plate">
    <i class="cut-sh" id="fishSh"></i>
    <img class="cut" id="fish" src="assets/fish.webp" width="{S['fish'][0]}" height="{S['fish'][1]}" alt="Whole peppered tilapia with dodo and two cups of pepper sauce">
{pin_html("j")}
{pin_html("f")}
    <section class="rice" id="rice" aria-label="Rice and fish">
      <h2>Rice and <em>fish.</em></h2>
      <p class="note">From the same kitchen, every day they're open.</p>
      <ol>
{rice_rows}
      </ol>
    </section>

    <section class="days" id="days" aria-label="Daily specials">
      <h2>Each day adds a <em>special.</em></h2>
      <ol>
{day_html}
      </ol>
      <p class="every"><b>Wednesday to Saturday:</b> moi moi elewe $5.99, pouch moi moi $3.99.</p>
      <div class="cater">
        <h3>We <em>cater.</em></h3>
        <p>Weddings, birthdays, office parties, dinner parties and concerts. Trays of jollof, swallow and soups. Message us with the date and head count.</p>
      </div>
    </section>

    <section class="thread" id="thread" aria-label="Order and visit">
      <header class="th-head"><img src="assets/avatar.webp" alt="" width="160" height="160"><div><b>Famous Princess Kitchen</b><span class="open-now">Tue to Sat from 2pm</span></div></header>
      <div class="msgs">
        <p class="msg in"><span>We're at <b>17036 W Little York Rd</b>, Houston, TX 77084. <a href="{MAP}" target="_blank" rel="noopener">Directions</a></span></p>
        <p class="msg in"><span>Tuesday to Friday 2pm to 9pm. Saturday 2pm to 10pm. Closed Sunday and Monday.</span></p>
        <p class="msg in"><span>Kindly send us a WhatsApp message to confirm your order. Or call <a href="{CALL}">(281) 815-5443</a>.</span></p>
        <blockquote class="msg in rv"><span>&ldquo;From the seafood okra to the Efo riro and the iyan olodo, I will definitely be coming back here.&rdquo;<cite>Adeola Nwagwu, Google review</cite></span></blockquote>
        <p class="msg out"><span>{MSG}</span></p>
      </div>
      <div class="cta-slot" id="ctaSlot"></div>
      <p class="demo">Demo site. Photos from Famous Princess Kitchen&rsquo;s own Google listing.</p>
    </section>
  </div>
  <div class="spacer" aria-hidden="true"></div>
</main>
<script>window.SIZES = {json.dumps(S)};</script>
<script src="liquid-glass.js?v={V}" defer></script>
<script src="site.js?v={V}" defer></script>
</body>
</html>
'''
open("index.html", "w", encoding="utf-8").write(html)
print("index.html", len(html))
