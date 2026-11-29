# Writes index.html. Bump V on every change to site.css or site.js.
# Run from the build folder: python lab/make_html.py
import json
V = 8
WA = "https://wa.me/18328790260?text=Hola%21%20I%27d%20like%20to%20order%20from%20Casa%20Honduras."
TEL = "tel:+18328790260"
MAP = "https://www.google.com/maps/search/?api=1&amp;query=Casa+Honduras+9621+Bissonnet+St+Houston+TX+77036"
ICON = ('<svg class="wa" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2a8.7 8.7 0 0 0-7.5 13.2L3.3 20.8l4.5-1.2A8.7 8.7 0 1 0 12 3.2Z" '
        'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle class="d d1" cx="8.4" cy="12" r="1.15"/>'
        '<circle class="d d2" cx="12" cy="12" r="1.15"/><circle class="d d3" cx="15.6" cy="12" r="1.15"/></svg>')
head = open("lab/head.html", encoding="utf-8").read()
S = json.load(open("lab/sizes.json"))

word = "".join(f'<span class="ch">{c}</span>' for c in "Honduras")

# the menu's inside pages: (id, photo, alt, title, title em, rows)
PAGES = [
    ("breakfast", "breakfast", "Honduran breakfast: fried eggs, avocado, cream, casamiento, fried cheese and grilled pork",
     "Desayunos,", "from 7am", [
        ("Desayuno hondureño", "eggs, beans, cheese, cream, plantain", "$7.99"),
        ("Desayuno con carne", "with steak, pork chop, chicken or sausage", "$10.99"),
        ("Huevos rancheros", "eggs in ranchero sauce", "$8.99"),
        ("Catfish breakfast", "fried catfish and eggs", "$11.99")]),
    ("baleadas", "baleadas", "Baleadas, folded flour tortillas off the griddle, wrapped in foil",
     "Baleadas", "y antojitos", [
        ("Baleada sencilla", "flour tortilla, beans, cheese, cream", "$1.99"),
        ("Baleada especial", "with egg and avocado", "$3.50"),
        ("Baleada con todo", "egg, avocado, cream and meat", "$4.99"),
        ("Pastelitos (2)", "beef and rice turnovers", "$5.99")]),
    ("tipico", "tipico", "Plato típico: grilled chorizo, carne asada, casamiento, salad and pickled onion",
     "Platos", "típicos", [
        ("Carne catracha", "grilled beef, Honduran style", "$10.99"),
        ("Pollo catracho", "chicken, Honduran style", "$9.99"),
        ("Chuleta de puerco", "fried pork chop", "$11.99"),
        ("Yuca con chicharrón", "cassava with fried pork", "$9.99")]),
    ("sopas", "sopas", "Sopa marinera with crab legs and shrimp beside a bowl of beef soup and rice",
     "Sopas", "y mariscos", [
        ("Sopa de mondongo", "tripe and vegetables, $10.99 in coconut", "$9.99"),
        ("Sopa de res", "beef soup", "$11.99"),
        ("Caracol con coco", "conch soup in coconut", "$14.99"),
        ("Almejas rancheras", "clams in ranchero sauce", "$17.99")]),
]
# the backs: this week. (photo, alt, kicker, title, line)
WEEK = [
    ("domingo", "Sopa de gallina with corn, squash and carrot", "Sunday", "Domingo de sopas.",
     "Sopa de pollo, mondongo and marinera, the Sunday pot."),
    ("room", "Their dining room: orange walls, dark wood tables, a match poster", "Every match", "Fútbol en vivo.",
     "Honduras and the big leagues on the big screens. Beer buckets on match days."),
    ("tacos", "A tray of Tacos Tuesday tacos with lime, onion and cilantro", "Tuesday", "Tacos, $1 each.",
     "Tacos Tuesday, all day. Live music some nights."),
    ("pollo", "Fried chicken beside scrambled eggs", "Monday to Friday", "2 pollos con tajadas, $18.",
     "Fried chicken on green plantain chips, all day."),
]


def rows(L):
    return "\n".join(f'          <li><span class="n"><b>{n}</b><small>{d}</small></span><span class="p">{p}</span></li>' for n, d, p in L)


def page(i, pid, img, alt, t, em, R):
    return f'''      <section class="face fr" aria-labelledby="h{pid}">
        <figure><img src="assets/{img}.webp" alt="{alt}" decoding="async"></figure>
        <div class="body"><h3 id="h{pid}">{t} <em>{em}</em></h3>
        <ol>
{rows(R)}
        </ol></div><i class="sh"></i>
      </section>'''


def back(img, alt, k, t, line):
    pos = ' style="object-position:50% 8%"' if img == "room" else ""
    return f'''      <section class="face bk">
        <figure><img src="assets/{img}.webp" alt="{alt}"{pos} decoding="async"></figure>
        <div class="body"><p class="k">{k}</p><h3>{t}</h3><p class="line">{line}</p></div><i class="sh"></i>
      </section>'''


COVER = '''      <section class="face fr cover" aria-label="Menu cover">
        <p class="c-top">Restaurant · Houston</p>
        <p class="c-word"><span>Casa</span>Honduras</p>
        <p class="c-bot">Comida hondureña.<br>Open every day from 7am.</p><i class="sh"></i>
      </section>'''

BACKCOVER = f'''      <section class="face bk backcover" id="card" aria-labelledby="cardH">
        <figure><img src="assets/front.webp" alt="Casa Honduras on Bissonnet Street: the red and blue sign over the door" decoding="async"></figure>
        <div class="body">
          <p class="open open-now">Open every day from 7am</p>
          <h3 id="cardH">9621 Bissonnet St, <em>Houston.</em></h3>
          <p class="story">Breakfast from 7am, baleadas, platos típicos and soup every day. Every match on the big screens.</p>
          <dl>
            <div><dt>Hours</dt><dd>Mon to Thu 7am to 11pm<br>Fri to Sun 7am to midnight</dd></div>
            <div><dt>Call</dt><dd><a href="{TEL}">(832) 879-0260</a> · <a href="{MAP}" target="_blank" rel="noopener">Directions</a></dd></div>
            <div><dt>Also in</dt><dd>New Orleans and Los Angeles</dd></div>
          </dl>
          <div class="cta-slot" id="ctaSlot" aria-hidden="true"></div>
        </div><i class="sh"></i>
      </section>'''

panels = []
# panel 0: the cover, its back is Sunday
panels.append(f'    <div class="pnl" data-i="0">\n{COVER}\n{back(*WEEK[0])}\n    </div>')
for i in range(1, 5):
    fr = page(i, *PAGES[i - 1])
    bk = back(*WEEK[i]) if i < 4 else BACKCOVER
    panels.append(f'    <div class="pnl" data-i="{i}">\n{fr}\n{bk}\n    </div>')
panel_html = "\n".join(panels)

html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#F6F6F3">
<title>Casa Honduras · Honduran restaurant on Bissonnet, Houston</title>
<meta name="description" content="Honduran restaurant at 9621 Bissonnet St, Houston. Breakfast from 7am, baleadas, platos típicos, sopas, pescado frito. Open every day. Order on WhatsApp (832) 879-0260.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Figtree:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="assets/fish.webp">
{head}
<link rel="stylesheet" href="liquid-glass.css?v={V}">
<link rel="stylesheet" href="site.css?v={V}">
</head>
<body>
<header class="bar" id="bar">
  <a class="mark" href="#top" aria-label="Casa Honduras"><b>Casa Honduras</b><i>Houston</i></a>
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
    <h1 class="sr">Casa Honduras, Honduran restaurant at 9621 Bissonnet St, Houston, TX</h1>
    <p class="word2" id="word2" aria-hidden="true">Casa</p>
    <p class="word" id="word" aria-hidden="true">{word}<i class="bl"></i></p>

    <div class="hero-l" id="heroL">
      <p class="lead">Honduran kitchen on Bissonnet, <em>Houston.</em></p>
      <p class="sub">Pescado frito, baleadas, platos típicos and soup every day. Breakfast from 7am, open late.</p>
    </div>
    <dl class="hero-r" id="heroR">
      <div><dt>Today</dt><dd class="open-now">Open every day from 7am</dd></div>
      <div><dt>Call</dt><dd><a href="{TEL}">(832) 879-0260</a></dd></div>
      <div><dt>Where</dt><dd>9621 Bissonnet St</dd></div>
    </dl>

    <section class="intro" id="intro" aria-labelledby="inH">
      <h2 id="inH">Honduran food, the way it&rsquo;s made <em>at home.</em></h2>
      <blockquote class="quote"><p>&ldquo;The Baleadas brought me home to Honduras, to the kitchen my grandma used to cook in.&rdquo;</p><cite>Katana Motors, Google review</cite></blockquote>
    </section>

    <h2 class="head" id="head1">The whole menu, <em>open.</em></h2>
    <h2 class="head" id="head2">This week at <em>Casa Honduras.</em></h2>

    <div class="menu-wrap" id="menuWrap">
      <div class="menu" id="menu">
{panel_html}
      </div>
    </div>

    <div class="items" id="items" aria-hidden="true">
      <img class="item" data-k="mug" src="assets/mug.webp" alt="" decoding="async">
      <img class="item" data-k="avocado" src="assets/avocado.webp" alt="" decoding="async">
      <img class="item" data-k="lime1" src="assets/lime1.webp" alt="" decoding="async">
      <img class="item" data-k="lime2" src="assets/lime2.webp" alt="" decoding="async">
    </div>
    <span class="fish-sh" id="fishSh" aria-hidden="true"></span>
    <img class="fish" id="fish" src="assets/fish.webp" alt="Their pescado frito: a whole fried fish with a tomato slice and pico de gallo" fetchpriority="high">
  </div>
  <div class="spacer" id="spacer" aria-hidden="true"></div>
</main>
<p class="demo">Demo site. Photos from Casa Honduras&rsquo; own Facebook and Google pages. Prices from their printed menu.</p>
<script>window.SIZES = {json.dumps(S)};</script>
<script src="liquid-glass.js?v={V}" defer></script>
<script src="site.js?v={V}" defer></script>
</body>
</html>
'''
open("index.html", "w", encoding="utf-8").write(html)
print("index.html v", V)
