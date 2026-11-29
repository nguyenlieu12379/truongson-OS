/* Casa Honduras, the menu. One fixed stage; scroll only drives motion. Nothing fades: each scene's end builds the
   next one's start. The stage holds one object, their fold-out menu: five paper panels on hinges.
   1 hero: their whole fried fish breathes across a giant blue "Honduras", leaning to the cursor
   2 the word slides away; the closed menu grows out from behind the fish; the fish settles onto its cover
   3 the menu opens twice: the rest of the menu flips over each new panel, the way a fold-out really opens:
     breakfast from 7am, baleadas
   4 peak: two more hinges and the whole menu lies open across the screen; the fish lifts off into the margin
   5 the open menu turns over in one piece: on the back, this week (Sunday soups, the matches, Tacos Tuesday,
     pollo con tajadas)
   6 the menu folds shut onto its back cover (hours, where, call, order); the word and the fish come back. Holds.
   Desktop: the hinges are vertical (the menu opens sideways). Phones: horizontal (it opens downward) and the
   camera pans along it. ?p=0.4 jumps there. */
(() => {
  const $ = (s) => document.getElementById(s);
  const root = document.documentElement;
  const SZ = window.SIZES;
  const stage = $('stage'), bar = $('bar');
  const word = $('word'), chars = [...word.querySelectorAll('.ch')], word2 = $('word2');
  const heroL = $('heroL'), heroR = $('heroR'), intro = $('intro'), head1 = $('head1'), head2 = $('head2');
  const fish = $('fish'), fishSh = $('fishSh');
  const menu = $('menu'), pnls = [...menu.querySelectorAll('.pnl')];
  const shades = pnls.map((p) => [...p.querySelectorAll('.sh')]);
  const faces = [...menu.querySelectorAll('.face')];
  const card = $('card'), cta = $('cta'), slot = $('ctaSlot');
  const items = [...document.querySelectorAll('.item')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const E3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const EO = (t) => 1 - Math.pow(1 - t, 3);
  const lerp = (a, b, t) => a + (b - a) * t;
  const r1 = (v) => Math.round(v * 10) / 10;
  const r2 = (v) => Math.round(v * 100) / 100;
  const put = (el, k, v) => { const c = el._c || (el._c = {}); if (c[k] !== v) { c[k] = v; el.style[k] = v; } };
  const at = (el, x, y, s = 1, extra = '') => put(el, 'transform', `translate3d(${r1(x)}px,${r1(y)}px,0)${s !== 1 ? ` scale(${s.toFixed(4)})` : ''}${extra}`);
  const vis = (el, on) => put(el, 'visibility', on ? 'visible' : 'hidden');
  const R = (x, y, w, h) => ({ x, y, w, h });
  const rl = (a, b, t) => R(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.w, b.w, t), lerp(a.h, b.h, t));
  const DEG = Math.PI / 180;

  // the score
  const T = {
    toCover: [0.05, 0.13], introIn: [0.1, 0.16], introOut: [0.18, 0.23],
    h1: [0.19, 0.25], h2: [0.255, 0.315],
    fishOff: [0.355, 0.41], h3: [0.37, 0.44], h4: [0.445, 0.515], head1In: [0.43, 0.48], head1Out: [0.595, 0.625],
    pan1: [0.4, 0.585],
    turn: [0.61, 0.7], head2In: [0.67, 0.72], head2Out: [0.785, 0.815], pan2: [0.705, 0.79],
    c4: [0.8, 0.84], c3: [0.815, 0.855], c2: [0.83, 0.87], c1: [0.845, 0.89],
    toClose: [0.835, 0.915], back: [0.86, 0.94], cta: [0.94, 0.985],
  };
  const FOLD = 178.5;                         // a closed hinge: nearly flat on its neighbour, a hair of paper between
  const CLOSED = [0, FOLD, -FOLD, FOLD, -FOLD]; // zigzag, like their fold-out
  const FISH = SZ.fish;                         // [w, h]
  // the drifting things: where each sits in each scene (fractions of the screen), its size and tilt.
  // They glide from one scene's spot to the next as you scroll, behind the menu, clear of the copy.
  //            hero          cover          open           peak           week           close
  const ANCH = [0.04, 0.15, 0.33, 0.55, 0.75, 0.96];
  const SPOTS = {
    d: {
      mug:     [[0.86, 0.2], [0.89, 0.3], [0.055, 0.36], [0.62, 0.1], [0.72, 0.1], [0.9, 0.2]],
      avocado: [[0.07, 0.12], [0.87, 0.8], [0.95, 0.72], [0.3, 0.985], [0.22, 0.985], [0.47, 0.9]],
      lime1:   [[0.44, 0.93], [0.47, 0.86], [0.94, 0.15], [0.78, 0.98], [0.86, 0.975], [0.76, 0.91]],
      lime2:   [[0.58, 0.95], [0.43, 0.18], [0.07, 0.88], [0.47, 0.085], [0.52, 0.08], [0.42, 0.16]],
      size:    { mug: 128, avocado: 190, lime1: 74, lime2: 96 },
    },
    m: {
      mug:     [[0.86, 0.13], [0.8, 0.74], [1.3, 0.5], [1.3, 0.55], [1.3, 0.45], [0.84, 0.6]],
      avocado: [[0.2, 0.93], [0.3, 0.85], [-0.3, 0.3], [-0.3, 0.4], [-0.3, 0.3], [0.2, 0.62]],
      lime1:   [[0.72, 0.94], [0.66, 0.92], [1.2, 0.86], [1.2, 0.9], [1.2, 0.82], [0.6, 0.63]],
      lime2:   [[0.12, 0.13], [0.16, 0.7], [-0.2, 0.72], [-0.2, 0.75], [-0.2, 0.7], [0.42, 0.6]],
      size:    { mug: 74, avocado: 104, lime1: 42, lime2: 54 },
    },
  };
  const TILT = { mug: -8, avocado: 14, lime1: 22, lime2: -16 };

  let VW = 0, VH = 0, TOP = 66, mob = false, L = {};
  let p = 0, pT = 0, t0 = performance.now(), forced = null, running = false;
  let lean = { x: 0, y: 0 }, leanT = { x: 0, y: 0 };
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const q = new URLSearchParams(location.search).get('p');
  if (q !== null && !isNaN(+q)) forced = clamp(+q);

  function capH(fs) {
    const c = document.createElement('canvas').getContext('2d');
    c.font = `400 ${fs}px "DM Serif Display", Georgia, serif`;
    return c.measureText('H').actualBoundingBoxAscent || fs * 0.7;
  }
  const fitW = (el, w) => { put(el, 'width', `${r1(w)}px`); };
  const fishR = (cx, cy, w) => R(cx - w / 2, cy - w * FISH[1] / FISH[0] / 2, w, w * FISH[1] / FISH[0]);

  // the hinge chain: angles in degrees (absolute per panel), positions along the axis and in depth
  function chain(k) {
    const len = mob ? L.ph : L.pw;
    const phi = [], a = [], z = [];
    let ang = 0, x = 0, d = 0, lo = 0, hi = 0;
    for (let i = 0; i < 5; i++) {
      if (i > 0) ang += CLOSED[i] * (1 - k[i]);
      phi.push(ang); a.push(x); z.push(d);
      x += len * Math.cos(ang * DEG); d -= len * Math.sin(ang * DEG);
      lo = Math.min(lo, x); hi = Math.max(hi, x);
    }
    return { phi, a, z, mid: (lo + hi) / 2, ext: hi - lo };
  }

  function layout() {
    [...stage.querySelectorAll('*')].forEach((el) => { el._c = {}; el.style.transform = ''; el.style.visibility = ''; });
    VW = root.clientWidth; VH = stage.clientHeight; mob = VW <= 760;
    const K = mob ? 1 : clamp(Math.min(VW / 1440, VH / 860), 1, 1.3); L.K = K;
    root.style.fontSize = `${16 * K}px`;
    TOP = bar.offsetHeight;
    const pad = mob ? 16 : Math.min(56, Math.max(24, VW * 0.035)); L.pad = pad;
    const AV = VH - TOP; L.AV = AV;

    // ---- the menu's panels
    menu.classList.toggle('v', mob);
    if (mob) {
      L.pw = VW - pad * 2;
      L.ph = Math.round(Math.max(160, Math.min(AV * 0.46, L.pw * 0.8)));
    } else {
      // big, readable panels: the open menu is wider than the screen and the camera pans along it
      L.headH = Math.max(52, Math.min(80, AV * 0.085));
      L.foot = Math.max(30, Math.min(56, AV * 0.055));
      const ph = AV - L.headH - L.foot;
      L.pw = Math.round(Math.min(ph * 0.52, (VW - pad * 2) / 3.05)); L.ph = Math.round(L.pw / 0.52);
    }
    pnls.forEach((el) => { put(el, 'width', `${L.pw}px`); put(el, 'height', `${L.ph}px`); put(el, 'transformOrigin', mob ? '50% 0' : '0 50%'); });
    // type on the paper scales with the panel; shrink it until every face fits
    let fz = mob ? L.ph / 13.5 : L.pw / 16.2;
    for (let n = 0; n < 14; n++) {
      menu.style.fontSize = `${fz.toFixed(2)}px`;
      const over = faces.some((f) => { const b = f.querySelector('.body') || f; return b.scrollHeight > b.clientHeight + 1 || f.scrollHeight > f.clientHeight + 1; });
      if (!over) break;
      fz *= 0.95;
    }
    L.fz = fz;

    // ---- hero: the word, the fish lying across its lower part, copy under it
    word.style.fontSize = '200px';
    let fs = (VW - pad * 2) * (mob ? 0.94 : 0.8) / word.scrollWidth * 200;
    fs = Math.min(fs, AV * (mob ? 0.16 : 0.33) / 0.72);
    word.style.fontSize = `${fs}px`; L.fs = fs; L.cap = capH(fs);
    L.bl = word.querySelector('.bl').offsetTop;
    L.ww = word.scrollWidth; L.wx = (VW - L.ww) / 2;
    word2.style.fontSize = `${r1(fs * 0.3)}px`;
    L.w2h = word2.offsetHeight;
    heroL.classList.remove('m'); fitW(heroL, mob ? VW - pad * 2 : Math.min(440 * K, VW * 0.32));
    const hlH = heroL.offsetHeight, hrH = heroR.offsetHeight;
    heroR.style.textAlign = mob ? 'left' : ''; heroR.querySelectorAll('div').forEach((d) => { d.style.justifyContent = mob ? 'flex-start' : ''; });
    if (mob) {
      const fw = Math.min(VW * 0.96, (AV - 36 - L.w2h - L.cap - hlH - hrH - 40) * FISH[0] / FISH[1]);
      const fh = fw * FISH[1] / FISH[0], blockH = L.w2h + L.cap * 0.88 + fh + 16 + hlH + 12 + hrH;
      L.BY = TOP + Math.max(18, (AV - blockH) * 0.5) + L.w2h + L.cap;
      L.fishH = fishR(VW / 2, L.BY - L.cap * 0.12 + fh / 2, fw);
      L.heroL = { x: pad, y: L.fishH.y + L.fishH.h + 16 };
      L.heroR = { x: pad, y: L.heroL.y + hlH + 12, left: true };
    } else {
      L.BY = TOP + AV * 0.45;
      const fw = Math.min(VW * 0.58, (VH - 52 - Math.max(hlH, hrH) - (L.BY - L.cap * 0.2)) * FISH[0] / FISH[1] * 1.1);
      const fh = fw * FISH[1] / FISH[0];
      L.fishH = fishR(VW / 2, L.BY - L.cap * 0.2 + fh / 2, fw);
      L.heroL = { x: pad, y: VH - 40 - hlH };
      L.heroR = { x: VW - pad - heroR.offsetWidth, y: VH - 40 - hrH };
    }
    L.w2 = { x: L.wx + fs * 0.02, y: L.BY - L.cap - L.w2h * 0.92 };
    const fx0 = L.fishH.x + L.fishH.w * 0.08, fx1 = L.fishH.x + L.fishH.w * 0.92;
    L.covered = chars.map((c) => { const a = L.wx + c.offsetLeft, b = a + c.offsetWidth; return b > fx0 && a < fx1; });

    // ---- the closed menu with the intro beside it (desktop) or under it (phone)
    intro.classList.toggle('compact', mob);
    if (mob) {
      L.coverC = { x: VW / 2, y: TOP + 12 + L.ph / 2 };
      fitW(intro, VW - pad * 2);
      L.intro = { x: pad, y: TOP + 12 + L.ph + 22 };
    } else {
      const iw = Math.min(440 * K, VW * 0.34);
      fitW(intro, iw);
      L.intro = { x: pad + VW * 0.03, y: TOP + (AV - intro.offsetHeight) / 2 };
      const left = L.intro.x + iw + VW * 0.06;
      L.coverC = { x: Math.max(left + L.pw / 2, VW * 0.62), y: TOP + AV / 2 };
    }
    // ---- the open menu: desktop centred under the heads; phone, a window the camera pans through
    if (mob) {
      L.view = { a: TOP + 10, b: VH - 14 };
      L.openC = { x: VW / 2 };
    } else {
      L.view = { a: pad, b: VW - pad };
      L.openC = { y: TOP + L.headH + L.ph / 2 };
      L.head = { x: pad, y: Math.max(TOP + 2, TOP + L.headH - head1.offsetHeight - 12) };
    }
    // the fish swims off the right edge while the menu is open, and comes back for the close
    L.park = mob ? fishR(VW * 1.6, VH * 0.6, VW * 0.5) : fishR(VW + L.fishH.w * 0.7, TOP + AV * 0.72, L.fishH.w * 0.5);

    // ---- close: the closed menu, back cover up (it is the card), the word and the fish beside it
    if (mob) {
      L.closeS = 1;
      L.closeC = { x: VW / 2, y: VH - 20 - L.ph / 2 };
      const top = TOP + 8, bottom = L.closeC.y - L.ph / 2 - 12;
      const s = Math.min(1, (VW - pad * 2) * 0.9 / L.ww);
      // the word and the fish as one block, centred in the room above the card
      const head = L.w2h * s * 0.9 + L.cap * s;
      const fw = Math.min(VW * 0.92, (bottom - top - head + L.cap * s * 0.2 - 10) * FISH[0] / FISH[1]);
      const fh = fw * FISH[1] / FISH[0], blockH = head - L.cap * s * 0.2 + fh;
      const y0 = top + Math.max(0, (bottom - top - blockH) / 2);
      L.wEnd = { x: (VW - L.ww * s) / 2, y: y0 + head, s };
      L.fishE = fishR(VW / 2, L.wEnd.y - L.cap * s * 0.2 + fh / 2, fw);
    } else {
      L.closeS = Math.min(1.5, (AV - 40) / L.ph, (VW * 0.36) / L.pw);
      L.closeC = { x: pad + VW * 0.05 + L.pw * L.closeS / 2, y: TOP + AV / 2 };
      const rx0 = L.closeC.x + L.pw * L.closeS / 2 + VW * 0.05, rw = VW - pad - rx0;
      const s = Math.min(1, rw * 0.94 / L.ww);
      const by = TOP + AV * 0.46;
      L.wEnd = { x: rx0 + (rw - L.ww * s) / 2, y: by, s };
      const fw = Math.min(rw * 0.86, (VH - 30 - (by - L.cap * s * 0.2)) * FISH[0] / FISH[1]);
      L.fishE = fishR(rx0 + rw / 2, by - L.cap * s * 0.2 + fw * FISH[1] / FISH[0] / 2, fw);
    }
    L.coveredE = chars.map((c) => { const a = L.wEnd.x + c.offsetLeft * L.wEnd.s, b = a + c.offsetWidth * L.wEnd.s; return b > L.fishE.x + L.fishE.w * 0.08 && a < L.fishE.x + L.fishE.w * 0.92; });

    // the one CTA: its home in the bar, and its slot on the back cover
    cta.classList.remove('travel'); ['left', 'top', 'width', 'height', 'fontSize'].forEach((k) => { cta.style[k] = ''; }); cta._c = {};
    const hr = cta.getBoundingClientRect();
    L.ctaHome = { x: hr.left, y: hr.top, w: hr.width, h: hr.height };
    L.slot = { x: slot.offsetLeft, y: slot.offsetTop, w: slot.offsetWidth, h: slot.offsetHeight };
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

  // the menu's state at p: hinge openness, turn, centre and scale
  function menuState(p) {
    const k = [0, 0, 0, 0, 0];
    const close = [0, T.c1, T.c2, T.c3, T.c4].map((c, i) => (i ? E3(seg(p, ...c)) : 0));
    [0, T.h1, T.h2, T.h3, T.h4].forEach((h, i) => { if (i) k[i] = E3(seg(p, ...h)) * (1 - close[i]); });
    const turn = E3(seg(p, ...T.turn));
    const ch = chain(k);
    const grow = E3(seg(p, ...T.toCover)), toC = E3(seg(p, ...T.toClose));
    let s = lerp(0.12, 1, grow), cx, cy;
    const f0 = L.fishH;
    const fishC = { x: f0.x + f0.w / 2, y: f0.y + f0.h / 2 };
    // the camera: along the menu's axis, centre the strip when it fits, else pan through it
    const Vv = L.view.b - L.view.a, E = ch.ext * s;
    let u = 0;
    if (p >= T.turn[0]) u = p < T.turn[1] ? 1 - turn : E3(seg(p, ...T.pan2));
    else u = E3(seg(p, ...T.pan1));
    const along = E <= Vv ? (L.view.a + L.view.b) / 2 : L.view.a + E / 2 - u * (E - Vv);
    if (mob) {
      const open = E3(seg(p, T.h1[0], T.h1[0] + 0.03));
      cx = L.coverC.x; cy = lerp(L.coverC.y, along, open);
    } else {
      const open = E3(seg(p, T.h1[0], T.h1[1]));
      cx = lerp(L.coverC.x, along, open); cy = lerp(L.coverC.y, L.openC.y, open);
    }
    if (grow < 1) { cx = lerp(fishC.x, L.coverC.x, grow); cy = lerp(fishC.y, L.coverC.y, grow); }
    s *= 1 - (mob ? 0.16 : 0.34) * Math.sin(Math.PI * turn);
    if (toC > 0) { cx = lerp(cx, L.closeC.x, toC); cy = lerp(cy, L.closeC.y, toC); s = lerp(s, L.closeS, toC); }
    return { k, ch, G: turn * 180, s, cx, cy, grow };
  }

  // panel 0 (the cover) on screen; it never turns before the fish has left it
  function coverRect(M) {
    const { ch, s, cx, cy } = M;
    if (mob) return R(cx - L.pw * s / 2, cy + (ch.a[0] - ch.mid) * s, L.pw * s, L.ph * s);
    return R(cx + (ch.a[0] - ch.mid) * s, cy - L.ph * s / 2, L.pw * s, L.ph * s);
  }

  function slideX(el, pos, tin, tout, from, to) {
    at(el, pos.x + (1 - E3(tin)) * from * VW + E3(tout) * to * VW, pos.y);
    vis(el, tin > 0 && tout < 1);
  }

  function draw(p, time) {
    if (!L.pw) return;
    const still = reduced.matches;
    const M = menuState(p);
    const breath = still ? 0 : Math.sin(time * 1.5);
    const back = E3(seg(p, ...T.back));

    // ---- the menu
    put(menu, 'transform', `translate3d(${r1(M.cx)}px,${r1(M.cy)}px,0) ${mob ? 'rotateX' : 'rotateY'}(${r2(M.G)}deg) scale(${M.s.toFixed(4)})`);
    const { ch } = M;
    pnls.forEach((el, i) => {
      const a = ch.a[i] - ch.mid, z = ch.z[i], f = ch.phi[i];
      put(el, 'transform', mob
        ? `translate3d(${r1(-L.pw / 2)}px,${r1(a)}px,${r1(z)}px) rotateX(${r2(-f)}deg)`
        : `translate3d(${r1(a)}px,${r1(-L.ph / 2)}px,${r1(z)}px) rotateY(${r2(f)}deg)`);
      // light from the front: a panel turned away from it darkens
      const c = Math.abs(Math.cos((f + (mob ? -M.G : M.G)) * DEG));
      const o = (0.46 * (1 - c)).toFixed(3);
      shades[i].forEach((sh) => put(sh, 'opacity', o));
    });
    put(menu, 'visibility', M.grow > 0 ? 'visible' : 'hidden');

    // ---- the word: still in the hero, covered letters sway; out to the left with the cover; back at the close
    const out = E3(seg(p, T.toCover[0], T.toCover[1] - 0.02));
    let wx = L.wx - out * VW * 1.15, wy = L.BY - L.bl, ws = 1;
    if (back > 0) { const e = L.wEnd; wx = lerp(-L.ww * e.s - 60, e.x, back); wy = e.y - L.bl * e.s; ws = e.s; }
    at(word, wx, wy, ws);
    vis(word, out < 1 || back > 0);
    const home = out === 0 || back >= 1;
    const cov = back > 0 ? L.coveredE : L.covered;
    chars.forEach((c, i) => {
      const on = cov[i] && !still && home;
      put(c, 'transform', on ? `rotate(${(Math.sin(time * 1.3 + i * 0.9) * 2).toFixed(2)}deg)` : '');
    });
    {
      let x = L.w2.x - out * VW * 1.15, y = L.w2.y, s = 1;
      if (back > 0) { const e = L.wEnd; x = lerp(-300, e.x + L.fs * e.s * 0.02, back); y = e.y - (L.cap + L.w2h * 0.92) * e.s; s = e.s; }
      at(word2, x, y, s);
      vis(word2, out < 1 || back > 0);
    }
    // hero copy: out to the sides as the cover grows
    at(heroL, L.heroL.x - E3(clamp(out * 1.3)) * VW * 1.1, L.heroL.y);
    at(heroR, L.heroR.x + (L.heroR.left ? -1 : 1) * E3(clamp(out * 1.3 - 0.1)) * VW * 1.1, L.heroR.y);
    vis(heroL, out < 1); vis(heroR, out < 1);

    // ---- the fish: hero > onto the cover > into the margin > beside the word at the close
    const cr = coverRect(M);
    const onCover = mob ? fishR(cr.x + cr.w * 0.72, cr.y + cr.h * 0.6, cr.w * 0.5) : fishR(cr.x + cr.w / 2, cr.y + cr.h * 0.62, cr.w * 0.94);
    const off = E3(seg(p, ...T.fishOff));
    let F;
    if (back > 0) F = rl(L.park, L.fishE, back);
    else if (off > 0) F = rl(onCover, L.park, off);
    else F = rl(L.fishH, onCover, M.grow);
    const hold = M.grow === 0 || back >= 1;
    const bob = !hold && !still && off > 0 ? Math.sin(time * 0.9) * 5 : 0;
    put(fish, 'width', `${r1(F.w)}px`);
    let extra = '';
    if (hold && !mob && !still) extra = ` perspective(1200px) rotateX(${(-lean.y * 8).toFixed(2)}deg) rotateY(${(lean.x * 11).toFixed(2)}deg)`;
    const sw = !still ? ` rotate(${(Math.sin(time * 0.7) * (hold ? 1.2 : 2)).toFixed(2)}deg)` : '';
    const br = hold && !still ? ` scale(${(1 + breath * 0.012).toFixed(4)})` : '';
    put(fish, 'transform', `translate3d(${r1(F.x)}px,${r1(F.y + bob)}px,0)${extra}${sw}${br}`);
    vis(fish, true);
    {
      const k = back > 0 ? E3(clamp(back * 1.4 - 0.4)) : 1 - E3(clamp(M.grow * 2.4));
      const w = F.w * 0.8;
      put(fishSh, 'width', `${r1(w)}px`); put(fishSh, 'height', `${r1(w * 0.09)}px`);
      put(fishSh, 'transform', `translate3d(${r1(F.x + F.w / 2 - w / 2)}px,${r1(F.y + F.h - w * 0.05)}px,0) scale(${Math.max(0.001, k).toFixed(3)})`);
      vis(fishSh, k > 0.001);
    }

    // ---- the drifting things: glide scene to scene, bob and turn a little, always behind the menu
    {
      const S = SPOTS[mob ? 'm' : 'd'];
      let i = 0;
      while (i < ANCH.length - 2 && p > ANCH[i + 1]) i++;
      const t = E3(seg(p, ANCH[i], ANCH[i + 1]));
      items.forEach((el, n) => {
        const k = el.dataset.k, a = S[k][i], b = S[k][i + 1];
        const w = S.size[k] * L.K, ar = SZ[k][1] / SZ[k][0];
        const x = lerp(a[0], b[0], t) * VW - w / 2, y = lerp(a[1], b[1], t) * VH - w * ar / 2;
        const bobY = still ? 0 : Math.sin(time * 0.8 + n * 1.7) * 6, bobR = still ? 0 : Math.sin(time * 0.5 + n) * 4;
        put(el, 'width', `${r1(w)}px`);
        put(el, 'transform', `translate3d(${r1(x)}px,${r1(y + bobY)}px,0) rotate(${r1(TILT[k] + bobR + (b[0] - a[0]) * t * 40)}deg)`);
      });
    }

    // ---- the intro beside the closed menu; the scene heads above the open menu (desktop)
    slideX(intro, L.intro, seg(p, ...T.introIn), seg(p, ...T.introOut), -1.1, -1.1);
    if (!mob) {
      slideX(head1, L.head, seg(p, ...T.head1In), seg(p, ...T.head1Out), -1.1, -1.1);
      slideX(head2, L.head, seg(p, ...T.head2In), seg(p, ...T.head2Out), -1.1, -1.1);
    } else { vis(head1, false); vis(head2, false); }

    // the one CTA leaves the bar's corner and lands in its slot on the back cover
    const tk = E3(seg(p, ...T.cta));
    if (tk <= 0) {
      if (cta.classList.contains('travel')) { cta.classList.remove('travel'); ['left', 'top', 'width', 'height', 'fontSize'].forEach((x) => { cta.style[x] = ''; }); cta._c = {}; }
    } else {
      if (!cta.classList.contains('travel')) cta.classList.add('travel');
      const s = L.closeS, x0 = L.closeC.x - L.pw * s / 2, y0 = L.closeC.y - L.ph * s / 2;
      const h0 = L.ctaHome, sx = x0 + L.slot.x * s, sy = y0 + L.slot.y * s;
      const arc = Math.sin(tk * Math.PI) * Math.min(90, VW * 0.06);
      put(cta, 'left', `${r1(lerp(h0.x, sx, tk) - arc)}px`); put(cta, 'top', `${r1(lerp(h0.y, sy, tk))}px`);
      put(cta, 'width', `${r1(lerp(h0.w, L.slot.w * s, tk))}px`); put(cta, 'height', `${r1(lerp(h0.h, L.slot.h * s, tk))}px`);
      put(cta, 'fontSize', `${lerp(mob ? 14 : 15.2, Math.min(17, L.fz * s * 0.92), tk).toFixed(2)}px`);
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

  // open now, from their Google hours (Mon to Thu 7am to 11pm, Fri to Sun 7am to midnight), Houston time
  (function openNow() {
    try {
      const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false });
      const x = Object.fromEntries(f.formatToParts(new Date()).map((o) => [o.type, o.value]));
      const h = (+x.hour % 24) + +x.minute / 60, d = x.weekday;
      const late = { Fri: 1, Sat: 1, Sun: 1 }[d];
      const c = late ? 24 : 23;
      const txt = h >= 7 && h < c ? `Open now until ${late ? 'midnight' : '11pm'}` : 'Closed now. Opens at 7am';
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
