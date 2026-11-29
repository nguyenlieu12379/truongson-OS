/* Cantinho Mineiro, the stove. One fixed stage; scroll only drives motion. Nothing fades: each scene's end builds the
   next one's start. Their logo is a red pot over a wood fire, and so is the page.
   1 hero: their red pot sits on a strip of real coals in front of a giant red "Cantinho Mineiro"
   2 the name slides apart; the pot and its fire glide left and grow; the caldos list sets in
   3 peak: the pot lifts off; the coals rise and spread until the whole screen is their churrasqueira (same photo)
   4 the fire shrinks into the first pan of a ribbon; nine of their trays pan past; buffet by the pound + a review
   5 the ribbon ends in three plates; the trays run off, the plates step up; à la carte list with prices
   6 the plates leave, the coals come back up, the pot drops onto them; two kitchens, the CTA lands in the card. Holds.
   ?p=0.4 jumps there. */
(() => {
  const $ = (s) => document.getElementById(s);
  const root = document.documentElement;
  const SZ = window.SIZES;
  const stage = $('stage'), bar = $('bar'), demo = document.querySelector('.demo');
  const w1 = $('w1'), w2 = $('w2'), ch1 = [...w1.querySelectorAll('.ch')], ch2 = [...w2.querySelectorAll('.ch')];
  const heroL = $('heroL'), heroR = $('heroR');
  const fire = $('fire'), fireImg = fire.querySelector('img'), scrim = $('scrim'), pot = $('pot');
  const pots = [pot, $('potB'), $('potC')], tagsP = [$('tagA'), $('tagB'), $('tagC')], limes = [$('lime1'), $('lime2')];
  const pins = [...document.querySelectorAll('.pin')];
  const soups = $('soups'), spH = [soups.querySelector('h2'), soups.querySelector('.size')], spRows = [...soups.querySelectorAll('li')];
  const kRows = spRows.filter((r) => r.dataset.k !== undefined);
  const peak = $('peak'), buf = $('buf'), quote = $('quote');
  const trays = [...document.querySelectorAll('.tile:not(.plate)')], plates = [...document.querySelectorAll('.tile.plate')];
  const carte = $('carte'), ctH = [carte.querySelector('h2')], ctRows = [...carte.querySelectorAll('li')];
  const close = $('close'), locs = [...close.querySelectorAll('.loc')], cta = $('cta'), slot = $('ctaSlot');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const E3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const EO = (t) => 1 - Math.pow(1 - t, 3);
  const E2 = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  const r1 = (v) => Math.round(v * 10) / 10;
  const put = (el, k, v) => { const c = el._c || (el._c = {}); if (c[k] !== v) { c[k] = v; el.style[k] = v; } };
  const at = (el, x, y, s = 1, extra = '') => put(el, 'transform', `translate3d(${r1(x)}px,${r1(y)}px,0)${s !== 1 ? ` scale(${s.toFixed(4)})` : ''}${extra}`);
  const vis = (el, on) => put(el, 'visibility', on ? 'visible' : 'hidden');
  const R = (x, y, w, h) => ({ x, y, w, h });
  const rl = (a, b, t) => R(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.w, b.w, t), lerp(a.h, b.h, t));
  const fitW = (el, w) => { put(el, 'width', `${r1(w)}px`); };

  // the score
  const T = {
    toSoup: [0.04, 0.13], soupIn: [0.09, 0.17], swap1: [0.175, 0.205], swap2: [0.235, 0.265], soupOut: [0.29, 0.32],
    lift: [0.285, 0.335], rise: [0.29, 0.4], pkIn: [0.385, 0.45], pins: [0.415, 0.46], pkOut: [0.5, 0.535],
    toRib: [0.5, 0.585], bufIn: [0.53, 0.6], pan: [0.585, 0.72], bufOut: [0.7, 0.735],
    toPlates: [0.712, 0.79], ctIn: [0.75, 0.82], ctOut: [0.86, 0.895], platesOut: [0.862, 0.91],
    back: [0.885, 0.955], cta: [0.955, 0.99],
  };
  const FW = SZ.fire[0], FH = SZ.fire[1], PA = SZ.pot[0] / SZ.pot[1];
  const PAB = SZ['pot-feijao'][0] / SZ['pot-feijao'][1], PAC = SZ['bowl-macarrao'][0] / SZ['bowl-macarrao'][1];
  const COAL = 0.15;   // the bottom 15% of their churrasqueira photo is the bed of coals

  let VW = 0, VH = 0, TOP = 66, mob = false, L = {};
  let p = 0, pT = 0, t0 = performance.now(), forced = null, running = false;
  let lean = { x: 0, y: 0 }, leanT = { x: 0, y: 0 };
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const q = new URLSearchParams(location.search).get('p');
  if (q !== null && !isNaN(+q)) forced = clamp(+q);

  function capH(fs) {
    const c = document.createElement('canvas').getContext('2d');
    c.font = `400 ${fs}px "DM Serif Display", Georgia, serif`;
    return c.measureText('C').actualBoundingBoxAscent || fs * 0.7;
  }
  // the pot (height d, top-left x,y) and the strip of coals it sits in
  const potAt = (cx, top, d) => R(cx - d * PA / 2, top, d * PA, d);
  const stripUnder = (P) => { const h = P.h * 0.5, w = P.w * 1.45; return R(P.x + P.w / 2 - w / 2, P.y + P.h - h * 0.6, w, h); };
  // where the photo sits inside a window: 'strip' shows the bed of coals, otherwise cover with a vertical focus
  function photo(r, kind, fy = 1) {
    let s;
    if (kind === 'strip') { s = Math.max(r.w / FW, r.h / (FH * COAL)); return { x: r.x + (r.w - FW * s) / 2, y: r.y + r.h - FH * s, s }; }
    s = Math.max(r.w / FW, r.h / FH); return { x: r.x + (r.w - FW * s) / 2, y: r.y + (r.h - FH * s) * fy, s };
  }
  const pl = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t) });

  function layout() {
    [...stage.querySelectorAll('*')].forEach((el) => { el._c = {}; el.style.transform = ''; el.style.visibility = ''; });
    VW = root.clientWidth; VH = stage.clientHeight; mob = VW <= 760;
    const K = mob ? 1 : clamp(Math.min(VW / 1440, VH / 860), 1, 1.3); L.K = K;
    root.style.fontSize = `${16 * K}px`;
    TOP = bar.offsetHeight;
    const pad = mob ? 16 : Math.min(56, Math.max(24, VW * 0.035)); L.pad = pad;
    const AV = VH - TOP;

    // ---- hero: the name; the pot in front of its lower half, sitting in its coals; copy at the bottom corners
    w1.style.fontSize = w2.style.fontSize = '200px';
    const W1 = w1.scrollWidth, W2 = w2.scrollWidth, GAP = 200 * 0.24;
    let fs;
    if (mob) fs = Math.min((VW - pad * 2) * 0.96 / W1 * 200, AV * 0.14 / 0.7);
    else fs = Math.min((VW - pad * 2) * 0.9 / (W1 + GAP + W2) * 200, AV * 0.3 / 0.7);
    const k = fs / 200; L.fs = fs; L.cap = capH(fs);
    w1.style.fontSize = w2.style.fontSize = `${fs}px`;
    L.W1 = W1 * k; L.W2 = W2 * k; L.GAP = GAP * k; L.asc = fs * 0.92;   // baseline sits ~0.92em under the box top
    const hlW = mob ? VW - pad * 2 : Math.min(400 * K, VW * 0.28);
    fitW(heroL, hlW);
    const hlH = heroL.offsetHeight, hrH = heroR.offsetHeight;
    if (mob) {
      const b1 = TOP + 12 + L.cap, b2 = b1 + fs * 0.9;
      L.w1 = { x: (VW - L.W1) / 2, y: b1 - L.asc }; L.w2 = { x: (VW - L.W2) / 2, y: b2 - L.asc };
      const top = b2 - L.cap * 0.16;
      const d = Math.max(90, Math.min(VW * 0.6, (VH - 26 - hlH - hrH - 26 - top) / 1.2));
      L.pot0 = potAt(VW / 2, top, d);
      L.strip0 = stripUnder(L.pot0);
      const sb = L.strip0.y + L.strip0.h;
      L.heroL = { x: pad, y: sb + 10 }; L.heroR = { x: pad, y: sb + 10 + hlH + 12, left: true };
    } else {
      const by = TOP + AV * 0.4, ww = L.W1 + L.GAP + L.W2, x0 = (VW - ww) / 2;
      L.w1 = { x: x0, y: by - L.asc }; L.w2 = { x: x0 + L.W1 + L.GAP, y: by - L.asc };
      const top = by - L.cap * 0.3;
      const d = Math.min(AV * 0.46, VW * 0.3, (VH - 34 - top) / 1.2);
      L.pot0 = potAt(VW / 2, top, d);
      L.strip0 = stripUnder(L.pot0);
      L.heroL = { x: pad, y: VH - 40 - hlH }; L.heroR = { x: VW - pad - heroR.offsetWidth, y: VH - 40 - hrH };
    }
    heroR.style.textAlign = mob ? 'left' : ''; heroR.querySelectorAll('div').forEach((d) => { d.style.justifyContent = mob ? 'flex-start' : ''; });
    // letters the pot covers
    const cover = (chars, wx) => chars.map((c) => { const a = wx + c.offsetLeft * 1, b = a + c.offsetWidth; return b > L.pot0.x + 12 && a < L.pot0.x + L.pot0.w - 12; });
    L.cov1 = cover(ch1, L.w1.x); L.cov2 = cover(ch2, L.w2.x);
    if (mob) L.cov1 = L.cov1.map(() => false);

    // ---- soups: the pot and its fire on one side, the list on the other (under it on phones)
    soups.classList.remove('compact');
    if (mob) {
      fitW(soups, VW - pad * 2); soups.classList.add('compact');
      const lh = soups.offsetHeight;
      const d = Math.max(80, Math.min(VW * 0.4, (VH - TOP - 10 - lh - 22) / 1.2));
      L.pot1 = potAt(VW / 2, TOP + 6, d); L.strip1 = stripUnder(L.pot1);
      const ly = L.strip1.y + L.strip1.h + 10;
      L.sp = { x: pad, y: ly, s: Math.min(1, (VH - ly - 22) / lh) };
    } else {
      const d = Math.min(AV * 0.6, VW * 0.32);
      L.pot1 = potAt(VW * 0.27, TOP + (AV - d * 1.2) / 2, d); L.strip1 = stripUnder(L.pot1);
      const lx = Math.max(VW * 0.5, L.strip1.x + L.strip1.w + VW * 0.03), lw = Math.min(560 * K, VW - pad - lx);
      fitW(soups, lw);
      let lh = soups.offsetHeight;
      if (lh > AV - 40) { soups.classList.add('compact'); lh = soups.offsetHeight; }
      const s = Math.min(1, (AV - 30) / lh);
      L.sp = { x: lx, y: TOP + Math.max(10, (AV - lh * s) / 2), s };
    }

    // the bean pot and the noodle bowl take the hero pot's place on the coals, bottoms on the same line
    {
      const P1 = L.pot1, cx = P1.x + P1.w / 2, bot = P1.y + P1.h;
      const wb = P1.w * 1.08, hb = wb / PAB, wc = P1.w * 0.8, hc = wc / PAC;
      L.potB1 = R(cx - wb / 2, bot - hb - P1.h * 0.02, wb, hb);
      L.potC1 = R(cx - wc / 2, bot - hc - P1.h * 0.05, wc, hc);
      L.potS = [P1, L.potB1, L.potC1];
    }
    L.tagW = tagsP.map((t) => t.offsetWidth); L.tagH = tagsP[0].offsetHeight;

    // ---- peak: the whole screen is the fire; the copy sits low on a scrim
    L.full = R(0, 0, VW, VH);
    fitW(peak, mob ? VW - pad * 2 : Math.min(560 * K, VW * 0.44));
    L.pk = { x: pad, y: VH - (mob ? 34 : 56) - peak.offsetHeight };
    L.scrim = R(0, L.pk.y - (mob ? 120 : 200), VW, VH - L.pk.y + (mob ? 120 : 200));

    // ---- buffet: heading top left, the ribbon across the middle, the review under it
    buf.classList.toggle('compact', mob); quote.classList.toggle('compact', mob);
    fitW(buf, mob ? VW - pad * 2 : Math.min(620 * K, VW * 0.5));
    fitW(quote, mob ? VW - pad * 2 : Math.min(520 * K, VW * 0.4));
    const bh = buf.offsetHeight, qh = quote.offsetHeight;
    L.buf = { x: pad, y: TOP + (mob ? 6 : 18) };
    const ry = L.buf.y + bh + (mob ? 16 : 26);
    let rh;
    if (mob) { rh = Math.min(VW * 0.56, VH - ry - 18 - qh - 26); L.quote = { x: pad, y: ry + rh + 18 }; }
    else { rh = Math.min(AV * 0.48, VH - 40 - qh - 26 - ry); L.quote = { x: VW - pad - quote.offsetWidth, y: ry + rh + 22 }; }
    L.rh = rh; L.ry = ry; const g = mob ? 10 : 14; L.g = g;
    // base x of every pan in the ribbon: the fire first, then nine trays (4:3), then three plates (4:5)
    L.xs = []; let x = pad;
    L.ws = [rh * 4 / 3, ...trays.map(() => rh * 4 / 3), ...plates.map(() => rh * 0.8)];
    L.ws.forEach((w) => { L.xs.push(x); x += w + g; });
    L.panEnd = x - g - (VW - pad);
    [...trays, ...plates].forEach((t, i) => { put(t, 'width', `${r1(L.ws[i + 1])}px`); put(t, 'height', `${r1(rh)}px`); });

    // ---- plates: they step up out of the ribbon; the list sits on the other side (under them on phones)
    carte.classList.remove('compact');
    if (mob) {
      const pw = (VW - pad * 2 - 16) / 3, ph = pw / 0.8;
      L.pl = plates.map((_, i) => R(pad + i * (pw + 8), TOP + 8 + (i === 1 ? 10 : 0), pw, ph));
      fitW(carte, VW - pad * 2); carte.classList.add('compact');
      const ly = TOP + 8 + ph + 22, lh = carte.offsetHeight;
      L.ct = { x: pad, y: ly, s: Math.min(1, (VH - ly - 22) / lh) };
    } else {
      const rx0 = VW * 0.4, rw = VW - pad - rx0;
      const pw = Math.min((rw - 2 * 16) / 3, AV * 0.66 * 0.8), ph = pw / 0.8;
      const cy = TOP + AV / 2 - ph / 2, off = [-0.09, 0.09, -0.03];
      const x0 = rx0 + (rw - (pw * 3 + 32)) / 2;
      L.pl = plates.map((_, i) => R(x0 + i * (pw + 16), cy + off[i] * ph, pw, ph));
      const lw = Math.min(480 * K, rx0 - pad - VW * 0.03);
      fitW(carte, lw);
      let lh = carte.offsetHeight;
      if (lh > AV - 40) { carte.classList.add('compact'); lh = carte.offsetHeight; }
      const s = Math.min(1, (AV - 30) / lh);
      L.ct = { x: pad, y: TOP + Math.max(10, (AV - lh * s) / 2), s };
    }

    // ---- close: two kitchens; the name and the pot back on its fire
    close.classList.remove('compact');
    if (mob) {
      fitW(close, VW - pad * 2); close.classList.add('compact');
      const s = Math.min(1, (VW * 0.58) / (L.W1 + L.GAP + L.W2));
      L.ws1 = s; L.w1c = { x: pad, y: TOP + 8 + L.cap * s - L.asc * s }; L.w2c = { x: pad + (L.W1 + L.GAP) * s, y: L.w1c.y };
      const d = 70; L.pot2 = potAt(VW - pad - d * PA / 2, TOP + 2, d); L.strip2 = stripUnder(L.pot2);
      const cy = Math.max(L.strip2.y + L.strip2.h + 2, TOP + 8 + L.cap * s + 18), ch = close.offsetHeight;
      L.cl = { x: pad, y: cy, s: Math.min(1, (VH - cy - 24) / ch) };
    } else {
      const cw = Math.min(640 * K, VW * 0.5);
      fitW(close, cw);
      let ch = close.offsetHeight;
      if (ch > AV - 40) { close.classList.add('compact'); ch = close.offsetHeight; }
      const s = Math.min(1, (AV - 30) / ch);
      L.cl = { x: pad + VW * 0.02, y: TOP + Math.max(10, (AV - ch * s) / 2), s };
      const rx0 = L.cl.x + cw * s + VW * 0.05, rw = VW - pad - rx0;
      const ws = Math.min(1, rw * 0.96 / (L.W1 + L.GAP + L.W2));
      L.ws1 = ws;
      const by = TOP + AV * 0.2 + L.cap * ws;
      const wx = rx0 + (rw - (L.W1 + L.GAP + L.W2) * ws) / 2;
      L.w1c = { x: wx, y: by - L.asc * ws }; L.w2c = { x: wx + (L.W1 + L.GAP) * ws, y: by - L.asc * ws };
      const d = Math.min(AV * 0.46, rw * 0.62 / PA, (VH - 40 - (by + 18)) / 1.2);
      L.pot2 = potAt(rx0 + rw / 2, by + 18, d); L.strip2 = stripUnder(L.pot2);
    }

    // ---- two lime halves (from their noodle soup photo) drift through the blank space of each scene
    {
      const ls = mob ? 46 : Math.min(96, VW * 0.065); L.ls = ls;
      const sq = (x, y) => R(x - ls / 2, y - ls / 2, ls, ls);
      const off = (x, y) => R(x, y, ls, ls);
      const P0 = L.pot0, P1 = L.pot1, P2 = L.pot2;
      const KP = {};
      KP.hero = [sq(P0.x - ls * 0.2, P0.y + P0.h * 0.78), sq(P0.x + P0.w + ls * 0.25, P0.y + P0.h * 0.3)];
      KP.soup = mob ? [sq(P1.x - ls * 0.6, P1.y + P1.h * 0.7), sq(P1.x + P1.w + ls * 0.5, P1.y + P1.h * 0.45)]
        : [sq(P1.x - ls * 0.15, P1.y + P1.h * 0.86), sq(P1.x + P1.w * 0.12, P1.y - ls * 0.1)];
      KP.up = [off(KP.soup[0].x - VW * 0.1, -ls * 2), off(KP.soup[1].x + VW * 0.1, -ls * 2.4)];
      if (mob) {
        KP.buf = [off(-ls * 2, L.ry + L.rh * 0.5), off(VW + ls, L.ry + L.rh * 0.3)];
        KP.pl = KP.buf;
      } else {
        KP.buf = [sq(pad + ls * 0.9, Math.min(VH - ls, L.ry + L.rh + (VH - L.ry - L.rh) / 2)), sq(VW - pad - ls * 0.8, TOP + ls * 0.9)];
        const pr = L.pl[2], pl0 = L.pl[0];
        KP.pl = [sq(pl0.x + ls * 0.3, Math.min(VH - ls * 0.7, pl0.y + pl0.h + ls * 0.9)), sq(pr.x + pr.w - ls * 0.2, Math.max(TOP + ls * 0.6, pr.y - ls * 0.6))];
      }
      KP.out = [off(VW + ls * 2, VH * 0.6), off(VW + ls * 3, VH * 0.3)];
      KP.close = [sq(P2.x - ls * 0.25, P2.y + P2.h * 0.75), sq(P2.x + P2.w + ls * 0.2, P2.y + P2.h * 0.3)];
      L.lk = [[0, 'hero'], [0.04, 'hero'], [0.13, 'soup'], [0.28, 'soup'], [0.335, 'up'], [0.54, 'up'], [0.6, 'buf'], [0.71, 'buf'], [0.79, 'pl'], [0.862, 'pl'], [0.9, 'out'], [0.92, 'out'], [0.96, 'close'], [1, 'close']].map(([q, k]) => [q, KP[k]]);
    }

    // the one CTA: its home in the bar, and its slot in the close
    cta.classList.remove('travel'); ['left', 'top', 'width', 'height', 'fontSize'].forEach((x) => { cta.style[x] = ''; }); cta._c = {};
    const hr = cta.getBoundingClientRect();
    L.ctaHome = { x: hr.left, y: hr.top, w: hr.width, h: hr.height };
    L.slot = { dx: slot.offsetLeft * L.cl.s, dy: slot.offsetTop * L.cl.s, w: Math.min(slot.offsetWidth, mob ? 9999 : 320) * L.cl.s, h: slot.offsetHeight * L.cl.s };
    draw(p, (performance.now() - t0) / 1000);
  }

  function frameLoop(now) {
    const doc = root.scrollHeight - innerHeight;
    pT = forced !== null ? forced : clamp(scrollY / Math.max(1, doc));
    p += (pT - p) * (forced !== null || reduced.matches ? 1 : 0.14);
    if (Math.abs(pT - p) < 0.0003) p = pT;
    lean.x += (leanT.x - lean.x) * 0.12; lean.y += (leanT.y - lean.y) * 0.12;
    draw(p, (now - t0) / 1000);
    requestAnimationFrame(frameLoop);
  }

  // a list: heading and rows slide in from one side, leave to the other
  function listMove(el, heads, rows, pos, tin, tout, from, to) {
    const off = (v) => v * VW;
    at(el, pos.x, pos.y, pos.s);
    heads.forEach((h, i) => put(h, 'transform', `translateX(${r1((1 - E3(clamp(tin * 2.2 - i * 0.12))) * off(from) + E3(clamp(tout * 2)) * off(to))}px)`));
    rows.forEach((row, i) => {
      const a = E3(clamp(tin * 2.2 - 0.3 - i * 0.1)), b = E3(clamp(tout * 2 - 0.1 - i * 0.06));
      put(row, 'transform', `translateX(${r1((1 - a) * off(from) + b * off(to))}px)`);
    });
    vis(el, tin > 0 && tout < 1);
  }

  function draw(p, time) {
    if (!L.pot0) return;
    const still = reduced.matches;
    const ts = E3(seg(p, ...T.toSoup)), rise = E2(seg(p, ...T.rise)), lift = seg(p, ...T.lift);
    const tr = E3(seg(p, ...T.toRib)), pan = E3(seg(p, ...T.pan)), tpl = seg(p, ...T.toPlates), back = seg(p, ...T.back);
    const breath = still ? 0 : Math.sin(time * 1.5);
    const holdHero = ts === 0, holdClose = back >= 1;

    // ---- the name: apart at the soups, back small at the close
    {
      const out = ts, b = E3(back);
      const place = (el, h, c, dir, chars, cov) => {
        let x = h.x + dir * out * VW * 1.1, y = h.y, s = 1;
        if (b > 0) { x = lerp(c.x + dir * VW * 0.9, c.x, b); y = c.y; s = L.ws1; }
        at(el, x, y, s);
        vis(el, out < 1 || b > 0);
        chars.forEach((ch, i) => {
          const on = cov[i] && !still && holdHero;
          put(ch, 'transform', on ? `rotate(${(Math.sin(time * 1.3 + i * 0.9) * 2.2).toFixed(2)}deg)` : '');
        });
      };
      place(w1, L.w1, L.w1c, -1, ch1, L.cov1);
      place(w2, L.w2, L.w2c, 1, ch2, L.cov2);
    }
    at(heroL, L.heroL.x - E3(clamp(ts * 1.4)) * VW * 1.1, L.heroL.y);
    at(heroR, L.heroR.x + (L.heroR.left ? -1 : 1) * E3(clamp(ts * 1.4 - 0.1)) * VW * 1.1, L.heroR.y);
    vis(heroL, ts < 1); vis(heroR, ts < 1);

    // ---- the pots: the hero pot glides to the soups; the bean pot and the noodle bowl take turns on the coals
    // (the one on the fire lifts straight up, the next drops in); the last one lifts off for the fire; the hero pot
    // drops back on at the close
    const sw = E3(seg(p, ...T.swap1)) + E3(seg(p, ...T.swap2));
    const cur = sw < 0.5 ? 0 : sw < 1.5 ? 1 : 2;
    pots.forEach((el, i) => {
      let P = i === 0 ? rl(L.pot0, L.pot1, ts) : L.potS[i], rot = 0, shown = true;
      const above = (r) => -r.h - 80;
      const down = i === 0 ? 1 : clamp((sw - (i - 1)) * 2 - 1);
      const up = i < 2 ? clamp((sw - i) * 2) : lift;
      if (i === 0 && back > 0) {
        const b = EO(seg(back, 0.25, 0.85));
        P = rl(R(L.pot2.x, above(L.pot2), L.pot2.w, L.pot2.h), L.pot2, b); rot = (1 - b) * 10;
      } else {
        if (down < 1) { const d = EO(down); P = R(P.x, lerp(above(P), P.y, d), P.w, P.h); rot = (1 - d) * 8; }
        if (up > 0) { const u = E3(up); P = R(P.x + u * VW * 0.03, lerp(P.y, above(P), u), P.w, P.h); rot = -u * 12; }
        shown = down > 0 && up < 1;
      }
      const hold = i === 0 && (holdHero || holdClose) && !still;
      const bob = !hold && !still && down >= 1 && up === 0 ? Math.sin(time * 1.1 + i) * 3 : 0;
      const sc = hold ? 1 + breath * 0.012 : 1;
      let extra = '';
      if (hold && !mob) extra = ` perspective(1100px) rotateX(${(-lean.y * 8).toFixed(2)}deg) rotateY(${(lean.x * 11).toFixed(2)}deg)`;
      put(el, 'width', `${r1(P.w)}px`);
      put(el, 'transformOrigin', '50% 50%');
      put(el, 'transform', `translate3d(${r1(P.x)}px,${r1(P.y + bob)}px,0)${extra}${rot ? ` rotate(${rot.toFixed(2)}deg)` : ''}${sc !== 1 ? ` scale(${sc.toFixed(4)})` : ''}`);
      vis(el, i === 0 ? (back > 0.25 || (back === 0 && up < 1)) : shown);
      // its tag, pinned at the rim: opens once the pot has landed, folds shut as it lifts
      const t = tagsP[i];
      const land = i === 0 ? E3(seg(p, T.soupIn[0] + 0.02, T.soupIn[1])) : E3(clamp((down - 0.6) / 0.4));
      const r = back > 0 ? 0 : land * (1 - E3(clamp(up * 3)));
      // desktop: on the open side, left of the pot; phones: over the pot's top edge
      const tx = mob ? clamp(P.x + P.w * 0.5 - L.tagW[i] / 2, L.pad, VW - L.pad - L.tagW[i]) : Math.max(L.pad, P.x - L.tagW[i] * 0.55), ty = mob ? P.y - L.tagH * 0.35 : P.y + P.h * 0.14;
      at(t, tx, ty + bob);
      put(t, 'clipPath', `inset(0 ${r1((1 - r) * 100)}% 0 0 round 999px)`);
      vis(t, r > 0.001);
    });
    kRows.forEach((row) => row.classList.toggle('on', +row.dataset.k === cur && ts >= 1 && lift === 0));

    // ---- the fire: a strip of coals under the pot > the whole screen > the first pan of the ribbon > back to a strip
    let F, ph, rx = 420, ry = 420, rad = 0;
    const flick = still ? 1 : 1 + Math.sin(time * 2.3) * 0.008 + Math.sin(time * 5.1) * 0.004;
    const stripK = (r) => { const q = photo(r, 'strip'); return { x: q.x - (flick - 1) * r.w / 2, y: q.y - (flick - 1) * (FH * q.s), s: q.s * flick }; };
    const pan0 = lerp(0, L.panEnd, pan);
    const tile0 = R(L.xs[0] - pan0, L.ry, L.ws[0], L.rh);
    if (back > 0) {
      const below = R(L.strip2.x, VH + 10, L.strip2.w, L.strip2.h);
      F = rl(below, L.strip2, E3(seg(back, 0, 0.6)));
      ph = stripK(F); rx = 62; ry = 100;
    } else if (tr > 0) {
      const tile = rl(L.full, tile0, tr);
      // trays leave the screen to the left during the pan; the fire pan with them
      F = tile; ph = pl(photo(L.full, 'cover', 1), photo(tile0, 'cover', 0.82), tr);
      if (tr >= 1) ph = photo(F, 'cover', 0.82);
      rad = 16 * tr;
    } else {
      const s0 = rl(L.strip0, L.strip1, ts);
      F = rl(s0, L.full, rise);
      ph = pl(stripK(s0), photo(L.full, 'cover', 1), rise);
      const rr = Math.pow(rise, 2.6); rx = lerp(62, 420, rr); ry = lerp(100, 420, rr);
    }
    put(fire, 'width', `${r1(F.w)}px`); put(fire, 'height', `${r1(F.h)}px`); at(fire, F.x, F.y);
    put(fire, 'borderRadius', `${r1(rad)}px`);
    if (fire._rx !== rx || fire._ry !== ry) { fire._rx = rx; fire._ry = ry; fire.style.setProperty('--rx', `${rx.toFixed(1)}%`); fire.style.setProperty('--ry', `${ry.toFixed(1)}%`); }
    put(fireImg, 'width', `${FW}px`); put(fireImg, 'height', `${FH}px`);
    put(fireImg, 'transform', `translate3d(${r1(ph.x - F.x)}px,${r1(ph.y - F.y)}px,0) scale(${ph.s.toFixed(4)})`);
    const fireOn = back > 0 || F.x + F.w > -10;
    vis(fire, fireOn);
    put(fire, 'zIndex', tr > 0 && back === 0 ? '5' : '3');
    const onFire = rise > 0.92 && tr < 0.35 && back === 0;
    bar.classList.toggle('on-fire', onFire); demo.classList.toggle('on-fire', onFire);

    // ---- soups list
    listMove(soups, spH, spRows, L.sp, seg(p, ...T.soupIn), seg(p, ...T.soupOut), 1, 1);

    // ---- peak copy and its scrim: up from the bottom, out to the left
    {
      const a = E3(seg(p, ...T.pkIn)), b = E3(seg(p, ...T.pkOut));
      at(peak, L.pk.x - b * VW * 1.1, L.pk.y + (1 - a) * (VH - L.pk.y + 40));
      vis(peak, a > 0 && b < 1);
      const sa = E3(seg(p, T.pkIn[0] - 0.02, T.pkIn[1] - 0.02)), sb = E3(seg(p, T.pkOut[0], T.toRib[0] + 0.03));
      put(scrim, 'width', `${VW}px`); put(scrim, 'height', `${r1(L.scrim.h)}px`);
      at(scrim, 0, L.scrim.y + (1 - sa) * L.scrim.h + sb * L.scrim.h);
      vis(scrim, sa > 0 && sb < 1);
    }

    // ---- tags pinned to the food in the fire photo
    {
      const a = seg(p, ...T.pins), b = E3(seg(p, T.pkOut[0], T.pkOut[0] + 0.025));
      pins.forEach((el, i) => {
        const x = ph.x + +el.dataset.x * FW * ph.s, y = ph.y + +el.dataset.y * FH * ph.s;
        const w = el.offsetWidth, h = el.offsetHeight;
        const ok = x > 10 && x < VW - 10 && y > TOP + h && y < L.pk.y - 16 && back === 0 && tr === 0;   // never on the peak copy
        const r = E3(clamp(a * 2 - i * 0.6)) * (1 - b);
        at(el, clamp(x - 16, L.pad, VW - L.pad - w), y - h - 10);
        put(el, 'clipPath', `inset(0 ${r1((1 - r) * 100)}% 0 0 round 999px)`);
        vis(el, ok && r > 0.001);
      });
    }

    // ---- the limes: from park to park, drifting while they rest
    {
      const K = L.lk; let k = 0;
      while (k < K.length - 2 && p > K[k + 1][0]) k++;
      const t = E3(seg(p, K[k][0], K[k + 1][0]));
      limes.forEach((el, i) => {
        const r = rl(K[k][1][i], K[k + 1][1][i], t);
        const dx = still ? 0 : Math.sin(time * 0.6 + i * 2.3) * 6, dy = still ? 0 : Math.cos(time * 0.5 + i * 1.7) * 7;
        put(el, 'width', `${r1(r.w)}px`);
        at(el, r.x + dx, r.y + dy, 1, ` rotate(${r1((still ? 0 : time * (i ? -7 : 5)) + p * 360 * (i ? -1 : 1))}deg)`);
        vis(el, r.x < VW + 5 && r.x + r.w > -5 && r.y + r.w > -5 && r.y < VH + 5);
      });
    }

    // ---- the ribbon: trays trail the fire in from the right, pan left; the plates at the end step up
    const tplE = E3(tpl), pout = seg(p, ...T.platesOut);
    trays.forEach((t, i) => {
      const k = i + 1;
      const enter = E3(clamp(tr * 1.25 - i * 0.03));
      let x = L.xs[k] - pan0 + (1 - enter) * VW * 1.05;
      x -= E3(clamp(tpl * 1.3 - (trays.length - 1 - i) * 0.02)) * VW * 1.2;
      at(t, x, L.ry);
      vis(t, tr > 0 && x < VW + 10 && x + L.ws[k] > -10);
    });
    plates.forEach((t, i) => {
      const k = trays.length + 1 + i;
      const enter = E3(clamp(tr * 1.25 - (k - 1) * 0.03));
      const r0 = R(L.xs[k] - pan0 + (1 - enter) * VW * 1.05, L.ry, L.ws[k], L.rh);
      const e = E3(clamp(tpl * 1.25 - i * 0.12));
      let r = rl(r0, L.pl[i], e);
      const o = E3(clamp(pout * 1.4 - (2 - i) * 0.2));
      r = R(r.x + o * VW * (mob ? 1.1 : 0.7), r.y, r.w, r.h);
      at(t, r.x, r.y, r.w / L.ws[k]);
      vis(t, tr > 0 && r.x < VW + 10 && o < 1);
    });

    // ---- buffet copy and the review
    {
      const a = E3(seg(p, ...T.bufIn)), b = E3(seg(p, ...T.bufOut));
      at(buf, L.buf.x - (1 - a) * VW * 1.1 - b * VW * 1.1, L.buf.y);
      vis(buf, a > 0 && b < 1);
      const qa = E3(seg(p, T.bufIn[0] + 0.02, T.bufIn[1] + 0.02)), qb = E3(seg(p, T.bufOut[0] - 0.01, T.bufOut[1]));
      at(quote, L.quote.x + (1 - qa) * VW * 1.1 + qb * VW * 1.1, L.quote.y);
      vis(quote, qa > 0 && qb < 1);
    }

    // ---- à la carte list
    listMove(carte, ctH, ctRows, L.ct, seg(p, ...T.ctIn), seg(p, ...T.ctOut), -1, -1);

    // ---- the close: up from the bottom; the two kitchens follow
    {
      const a = E3(seg(p, T.back[0] + 0.01, T.back[1]));
      at(close, L.cl.x, L.cl.y + (1 - a) * (VH - L.cl.y + 40), L.cl.s);
      locs.forEach((el, i) => put(el, 'transform', `translateY(${r1((1 - E3(clamp(a * 1.6 - 0.35 - i * 0.15))) * VH * 0.4)}px)`));
      vis(close, a > 0);
    }

    // the one CTA leaves the bar's corner and lands in its slot once the close is in
    const tk = E3(seg(p, ...T.cta));
    if (tk <= 0) {
      if (cta.classList.contains('travel')) { cta.classList.remove('travel'); ['left', 'top', 'width', 'height', 'fontSize'].forEach((x) => { cta.style[x] = ''; }); cta._c = {}; }
    } else {
      if (!cta.classList.contains('travel')) cta.classList.add('travel');
      const h0 = L.ctaHome, sx = L.cl.x + L.slot.dx, sy = L.cl.y + L.slot.dy;
      const arc = Math.sin(tk * Math.PI) * Math.min(90, VW * 0.06);
      put(cta, 'left', `${r1(lerp(h0.x, sx, tk) - arc)}px`); put(cta, 'top', `${r1(lerp(h0.y, sy, tk))}px`);
      put(cta, 'width', `${r1(lerp(h0.w, L.slot.w, tk))}px`); put(cta, 'height', `${r1(lerp(h0.h, L.slot.h, tk))}px`);
      put(cta, 'fontSize', `${lerp(mob ? 14 : 15.2, 16.8 * Math.min(1, L.cl.s + 0.1), tk).toFixed(2)}px`);
    }
  }

  function start() {
    layout();
    if (forced !== null) {
      const doc = root.scrollHeight - innerHeight; scrollTo(0, forced * doc);
      p = pT = forced; draw(p, 0); forced = null;
    }
    if (!running) { running = true; requestAnimationFrame(frameLoop); }
  }

  // open now, from their Google hours (both kitchens, every day 11 AM to 10 PM), Newark time
  (function openNow() {
    try {
      const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: 'numeric', hour12: false });
      const x = Object.fromEntries(f.formatToParts(new Date()).map((o) => [o.type, o.value]));
      const h = (+x.hour % 24) + +x.minute / 60;
      const txt = h >= 11 && h < 22 ? 'Open now until 10 PM' : h < 11 ? 'Opens today at 11 AM' : 'Closed now. Opens at 11 AM';
      document.querySelectorAll('.open-now').forEach((el) => { el.textContent = txt; });
    } catch (e) { /* keep the static line */ }
  })();

  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { leanT.x = (e.clientX / innerWidth - 0.5) * 2; leanT.y = (e.clientY / innerHeight - 0.5) * 2; } }, { passive: true });
  let rz = 0;
  addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(layout); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  addEventListener('load', layout);
  start();
  stage.querySelectorAll('img').forEach((im) => { im.loading = 'eager'; if (im.decode) im.decode().catch(() => {}); });
  addEventListener('DOMContentLoaded', () => { if (window.LiquidGlass) LiquidGlass.cursorBall(); });
})();
