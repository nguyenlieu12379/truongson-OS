# Writes index.html. Bump V on every change to site.css or site.js.
# Run from the build folder: python lab/make_html.py
import json
V = 10
WA = "https://wa.me/18622981264?text=Ol%C3%A1%21%20I%27d%20like%20to%20order%20from%20Cantinho%20Mineiro."
ICON = ('<svg class="wa" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2a8.7 8.7 0 0 0-7.5 13.2L3.3 20.8l4.5-1.2A8.7 8.7 0 1 0 12 3.2Z" '
        'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle class="d d1" cx="8.4" cy="12" r="1.15"/>'
        '<circle class="d d2" cx="12" cy="12" r="1.15"/><circle class="d d3" cx="15.6" cy="12" r="1.15"/></svg>')
head = open("lab/head.html", encoding="utf-8").read()
S = json.load(open("lab/sizes.json"))
chars = lambda w: "".join(f'<span class="ch">{c}</span>' for c in w)

SOUPS = [("Mandioca com carne", "yuca and beef", "$7", "$10"),
         ("Caldo de feijão", "bean soup, mineiro style", "$7", "$10"),
         ("Canja de galinha", "chicken and rice", "$7", "$10"),
         ("Caldo verde", "potato, collards, sausage", "$7", "$10"),
         ("Macarrão com frango", "noodle soup, or with beef", "$7", "$10"),
         ("Sopa de ervilha", "split pea with bacon", "$7", "$10"),
         ("Vegetais com frango", "vegetables, or with beef", "$7", "$10"),
         ("Sopa da imunidade", "the house special", "$8", "$10")]
CARTE = [("Tutu à mineira", "bean purée, the Minas classic", "$28"),
         ("Feijoada", "black beans and pork", "$25"),
         ("Bife acebolado", "steak with onions", "$25"),
         ("Bife a cavalo", "steak, egg on top", "$25"),
         ("Picadinho de carne", "beef stew, diced", "$25"),
         ("Estrogonofe de carne", "beef stroganoff", "$25"),
         ("Frango à parmegiana", "chicken parm", "$24"),
         ("Frango grelhado", "grilled chicken", "$22"),
         ("Filé de peixe", "breaded fish fillet", "$22"),
         ("Marmita de churrasco", "mixed churrasco to go", "$22")]
KPOT = {0: 0, 1: 1, 4: 2}   # rows with a pot of their own on the fire: mandioca (hero pot), feijão, macarrão
soup_rows = "\n".join(f'        <li{(" data-k=" + chr(34) + str(KPOT[i]) + chr(34)) if i in KPOT else ""}><span class="n"><b>{n}</b><small>{d}</small></span><span class="p">{a}<i>/</i>{b}</span></li>' for i, (n, d, a, b) in enumerate(SOUPS))
carte_rows = "\n".join(f'        <li><span class="n"><b>{n}</b><small>{d}</small></span><span class="p">{p}</span></li>' for n, d, p in CARTE)

TRAYS = ["Collards, eggs, sausage and torresmo, with a tomato rose", "Roast potatoes and peppers", "Potato salad under onion flowers",
         "Collards, beans and crackling", "Fish with lemon", "Carrot salad with potato sticks", "Collards, sausage and torresmo",
         "Chicken salad with potato sticks", "Baked pasta with a tomato rose"]
CAP = ["Collards, eggs and torresmo", "Roast potatoes", "Potato salad", "Collards, beans, crackling", "Fish with lemon", "Carrot salad, potato sticks", "Collards and linguiça", "Chicken salad", "Baked pasta"]
tiles = "\n".join(f'    <figure class="tile" data-i="{i}"><img src="assets/tray{i+1}.webp" alt="{a}, on their buffet" decoding="async"><figcaption>{CAP[i]}</figcaption></figure>' for i, a in enumerate(TRAYS))
PLATES = ["Steak with onions, rice, fries and salad", "Chicken parm with rice", "Pork with onions, rice and salad"]
PCAP = [("Bife acebolado", "$25"), ("Frango à parmegiana", "$24"), ("Porco acebolado", "$25")]
plates = "\n".join(f'    <figure class="tile plate" data-i="{i}"><img src="assets/plate{i+1}.webp" alt="{a}, on their engraved table" decoding="async"><figcaption>{PCAP[i][0]} <span>{PCAP[i][1]}</span></figcaption></figure>' for i, a in enumerate(PLATES))

DIR1 = "https://www.google.com/maps/search/?api=1&amp;query=Cantinho+Mineiro+174+Wilson+Ave+Newark+NJ"
DIR2 = "https://www.google.com/maps/search/?api=1&amp;query=Cantinho+Mineiro+2+51+Niagara+St+Newark+NJ"

html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#F6F5F2">
<title>Cantinho Mineiro · Comida mineira, buffet and churrasco in Newark</title>
<meta name="description" content="Comida mineira in the Ironbound: buffet by the pound, churrasco off the fire, caldos and plates. 174 Wilson Ave and 51 Niagara St, Newark. Every day 11 AM to 10 PM. Order on WhatsApp.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Manrope:wght@500;600;700;800&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="assets/pot.webp">
<link rel="preload" as="image" href="assets/fire.webp">
{head}
<link rel="stylesheet" href="liquid-glass.css?v={V}">
<link rel="stylesheet" href="site.css?v={V}">
</head>
<body>
<header class="bar" id="bar">
  <a class="mark" href="#top" aria-label="Cantinho Mineiro"><img class="av" src="assets/avatar.webp" alt="" width="148" height="148"><b>Cantinho Mineiro</b></a>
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
    <h1 class="sr">Cantinho Mineiro, comida mineira, buffet by the pound and churrasco in the Ironbound, Newark, NJ</h1>
    <p class="word" id="w1" aria-hidden="true">{chars("Cantinho")}</p>
    <p class="word" id="w2" aria-hidden="true">{chars("Mineiro")}</p>

    <div class="hero-l" id="heroL">
      <p class="lead">Comida mineira in the <em>Ironbound.</em></p>
      <p class="sub">Buffet by the pound and churrasco off the fire, every day 11 to 10. Free delivery in the Ironbound.</p>
    </div>
    <dl class="hero-r" id="heroR">
      <div><dt>Today</dt><dd class="open-now">Open daily, 11 AM to 10 PM</dd></div>
      <div><dt>Call</dt><dd><a href="tel:+19733239372">(973) 323-9372</a></dd></div>
      <div><dt>Rated</dt><dd>4.0 on Google, 334 reviews</dd></div>
    </dl>

    <div class="fire" id="fire"><img src="assets/fire.webp" alt="Their churrasqueira: picanha and skewers turning over open coals" fetchpriority="high"></div>
    <div class="scrim" id="scrim" aria-hidden="true"></div>
    <img class="pot" id="pot" src="assets/pot.webp" alt="Mandioca com carne in their red pot" fetchpriority="high">
    <img class="pot" id="potB" src="assets/pot-feijao.webp" alt="Caldo de feijão in a brown clay pot" decoding="async">
    <img class="pot" id="potC" src="assets/bowl-macarrao.webp" alt="Noodle soup with chicken in a white bowl" decoding="async">
    <p class="ptag" id="tagA" aria-hidden="true"><i></i><b>Mandioca com carne</b><span>$7 / $10</span></p>
    <p class="ptag" id="tagB" aria-hidden="true"><i></i><b>Caldo de feijão</b><span>$7 / $10</span></p>
    <p class="ptag" id="tagC" aria-hidden="true"><i></i><b>Macarrão com frango</b><span>$7 / $10</span></p>
    <img class="lime" id="lime1" src="assets/lime1.webp" alt="" decoding="async">
    <img class="lime" id="lime2" src="assets/lime2.webp" alt="" decoding="async">
    <p class="pin" data-x="0.40" data-y="0.70" aria-hidden="true"><i></i><b>Picanha</b></p>
    <p class="pin" data-x="0.66" data-y="0.93" aria-hidden="true"><i></i><b>Open coals</b></p>

    <section class="list soups" id="soups" aria-labelledby="spH">
      <h2 id="spH">Caldos, hot <em>from the pot.</em></h2>
      <p class="size">Small <b>$7</b> · Large <b>$10</b></p>
      <ol>
{soup_rows}
      </ol>
    </section>

    <section class="peak" id="peak" aria-labelledby="pkH">
      <h2 id="pkH">Churrasco, <em>off the fire.</em></h2>
      <p>Picanha, linguiça and chicken turn over real coals all day. Take it home: marmita de churrasco, $22.</p>
    </section>

    <section class="buf" id="buf" aria-labelledby="bfH">
      <h2 id="bfH">Buffet <em>by the pound.</em></h2>
      <p>Homemade mineiro dishes, salads and churrasco, every day. Fill your plate, pay by weight.</p>
    </section>
    <blockquote class="quote" id="quote"><p>&ldquo;It&rsquo;s a buffet but you pay by the weight. You&rsquo;ll understand once you fill up your first plate, it&rsquo;s totally worth it.&rdquo;</p><cite>Gabriel, Google review</cite></blockquote>

    <div class="ribbon" id="ribbon">
{tiles}
{plates}
    </div>

    <section class="list carte" id="carte" aria-labelledby="ctH">
      <h2 id="ctH">À la carte, <em>from $22.</em></h2>
      <ol>
{carte_rows}
      </ol>
    </section>

    <section class="close" id="close" aria-labelledby="clH">
      <img class="cl-av" src="assets/avatar.webp" alt="Cantinho Mineiro logo" width="148" height="148"><p class="open open-now">Open daily, 11 AM to 10 PM</p>
      <h2 id="clH">Two kitchens <em>in the Ironbound.</em></h2>
      <p class="rated">4.0 on Google, 334 reviews</p>
      <p class="story">Free delivery in the Ironbound. Hillside, Elizabeth and Kearny for a fee.</p>
      <div class="locs">
        <div class="loc"><h3>Wilson Ave</h3><p>174 Wilson Ave, Newark, NJ 07105</p><p><a href="tel:+19733239372">(973) 323-9372</a></p><p>Daily 11 AM to 10 PM · <a href="{DIR1}" target="_blank" rel="noopener">Directions</a></p></div>
        <div class="loc"><h3>Niagara St</h3><p>51 Niagara St, Newark, NJ 07105</p><p><a href="tel:+19732300913">(973) 230-0913</a></p><p>Daily 11 AM to 10 PM · <a href="{DIR2}" target="_blank" rel="noopener">Directions</a></p></div>
      </div>
      <div class="cta-slot" id="ctaSlot" aria-hidden="true"></div>
    </section>
  </div>
  <div class="spacer" id="spacer" aria-hidden="true"></div>
</main>
<p class="demo">Demo site. Photos from Cantinho Mineiro&rsquo;s own Instagram.</p>
<script>window.SIZES = {json.dumps(S)};</script>
<script src="liquid-glass.js?v={V}" defer></script>
<script src="site.js?v={V}" defer></script>
</body>
</html>
'''
open("index.html", "w", encoding="utf-8").write(html)
print("index.html v", V)
