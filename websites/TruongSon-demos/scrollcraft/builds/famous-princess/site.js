/* Famous Princess African Kitchen, the pair. One fixed stage; scroll only drives motion. Nothing fades and nothing
   pops: every piece arrives or leaves by moving, or is covered by something moving over it.
   1 hero: their pounded yam and egusi plate breathes in front of a giant PRINCESS set like their logo (gold, brown depth)
   2 the word leaves; the plate grows to the middle and pins draw out of the food: pounded yam, egusi, assorted meat
   3 two round frames grow out of the plate: the egusi pot out of the bowl, the pounded yam out of the yam. They part;
     the swallow list sets in between them
   4 the swallow parks on the pot's rim; the pot grows and rolls through egusi, efo riro, abula; soups and stews list
   5 peak: the pot becomes the first dish of a round table, the swallow moves to the middle and the yam steps out of it;
     five more dishes are served onto the ring from beyond the edges, each with its name and price; the table turns
   6 the dishes slide back out past the edges; jollof comes in from the left and the whole tilapia from the right,
     pins draw onto them beside the rice list
   7 jollof leaves; the tilapia moves over as Friday's plate beside the day specials and catering
   8 a WhatsApp thread rises as the tilapia sinks: where, when, what to send; the plate and the word come back. Holds.
   ?p=0.4 jumps there. */
(() => {
  const $ = (s) => document.getElementById(s);
  const root = document.documentElement;
  const SZ = window.SIZES;
  const stage = $('stage'), bar = $('bar');
  const word = $('word'), chars = [...word.querySelectorAll('.ch')], wTop = $('wTop'), wBot = $('wBot');
  const heroL = $('heroL'), heroR = $('heroR');
  const plate = $('plate'), plateSh = $('plateSh'), drift = $('drift');
  const cA = $('cA'), aImgs = [...cA.querySelectorAll('img')], cB = $('cB'), plus = $('plus');
  const swal = $('swal'), swParts = [swal.querySelector('h2'), swal.querySelector('.note'), ...swal.querySelectorAll('li')];
  const soups = $('soups'), soParts = [soups.querySelector('h2'), soups.querySelector('.note'), ...soups.querySelectorAll('li'), soups.querySelector('.stews')];
  const tag0 = $('tag0'), dishes = [...document.querySelectorAll('.dish')], dTags = dishes.map((d) => d.querySelector('.tag'));
  const hub = $('hub'), hubSh = $('hubSh');
  const peakCopy = $('peakCopy'), pkParts = [...peakCopy.children];
  const plateCopy = $('plateCopy'), pcParts = [...plateCopy.children];
  const jollof = $('jollof'), jollofSh = $('jollofSh'), fish = $('fish'), fishSh = $('fishSh');
  const rice = $('rice'), rcParts = [rice.querySelector('h2'), rice.querySelector('.note'), ...rice.querySelectorAll('li')];
  const pins = [...document.querySelectorAll('.pin')].map((el) => ({ el, g: el.dataset.g, fx: +el.dataset.fx, fy: +el.dataset.fy, dx: +el.dataset.dx, dy: +el.dataset.dy, m: el.dataset.m === '1',
    dot: el.querySelector('.dot'), ln: el.querySelector('.ln'), pill: el.querySelector('.pill') }));
  const days = $('days'), dyParts = [days.querySelector('h2'), ...days.querySelectorAll('li'), days.querySelector('.every'), days.querySelector('.cater')];
  const thread = $('thread'), msgs = [...thread.querySelectorAll('.msg')];
  const cta = $('cta'), slot = $('ctaSlot');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const E3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const EO = (t) => 1 - Math.pow(1 - t, 3);
  const EI = (t) => t * t * t;
  const lerp = (a, b, t) => a + (b - a) * t;
  const r1 = (v) => Math.round(v * 10) / 10;
  const put = (el, k, v) => { const c = el._c || (el._c = {}); if (c[k] !== v) { c[k] = v; el.style[k] = v; } };
  const at = (el, x, y, s = 1, extra = '') => put(el, 'transform', `translate3d(${r1(x)}px,${r1(y)}px,0)${s !== 1 ? ` scale(${s.toFixed(4)})` : ''}${extra}`);
  const vis = (el, on) => put(el, 'visibility', on ? 'visible' : 'hidden');
  const R = (x, y, w, h) => ({ x, y, w, h });
  const rl = (a, b, t) => R(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.w, b.w, t), lerp(a.h, b.h, t));
  const C = (cx, cy, d) => R(cx - d / 2, cy - d / 2, d, d);           // a circle as its box
  const box = (el, r, radius) => {
    put(el, 'width', `${r1(r.w)}px`); put(el, 'height', `${r1(r.h)}px`); at(el, r.x, r.y);
    if (radius !== undefined) put(el, 'borderRadius', typeof radius === 'string' ? radius : `${r1(radius)}px`);
  };
  // a photo layer rolling up into its frame (inset from the top shrinks to 0)
  const roll = (img, t) => { put(img, 'clipPath', t >= 1 ? 'none' : `inset(${r1((1 - t) * 100)}% 0 0 0)`); };

  // the score
  const T = {
    heroOut: [0.04, 0.09], wordOut: [0.04, 0.1], plateUp: [0.05, 0.11], pinH: [0.09, 0.135], pcIn: [0.09, 0.135],
    pinHOut: [0.165, 0.185], pcOut: [0.165, 0.195], grow: [0.18, 0.225], apart: [0.22, 0.28], swIn: [0.25, 0.3],
    swOut: [0.325, 0.355], toPot: [0.34, 0.4], soIn: [0.37, 0.42], roll1: [0.425, 0.445], roll2: [0.46, 0.48],
    soOut: [0.505, 0.535], toRing: [0.505, 0.555], step: [0.545, 0.58], pkIn: [0.545, 0.59], serve: [0.57, 0.66], turn: [0.65, 0.72],
    out: [0.735, 0.775], pkOut: [0.73, 0.76], riceIn: [0.755, 0.8], rcIn: [0.77, 0.81], pinR: [0.795, 0.83],
    pinROut: [0.845, 0.862], rcOut: [0.845, 0.87], toSpec: [0.85, 0.89], dyIn: [0.865, 0.905],
    dyOut: [0.925, 0.95], up: [0.925, 0.965], back: [0.93, 0.97], msgs: [0.95, 0.98], cta: [0.965, 0.99],
  };
  const JO = SZ.jollof, FI = SZ.fish;
  const PL = SZ.plate, YM = SZ.yam;
  // the bowl and the yam inside the plate cutout, as fractions of its box (centre, and a size that covers each)
  const BOWL = { x: 0.645, y: 0.36, d: 0.6 }, YAMP = { x: 0.2, y: 0.47, d: 0.42 };

  let VW = 0, VH = 0, TOP = 66, mob = false, L = {};
  let p = 0, pT = 0, t0 = performance.now(), forced = null, running = false;
  let lean = { x: 0, y: 0 }, leanT = { x: 0, y: 0 };
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const q = new URLSearchParams(location.search).get('p');
  if (q !== null && !isNaN(+q)) forced = clamp(+q);

  function capH(fs) {
    const c = document.createElement('canvas').getContext('2d');
    c.font = `700 ${fs}px Antonio, "Arial Narrow", sans-serif`;
    return c.measureText('P').actualBoundingBoxAscent || fs * 0.8;
  }
  const fitW = (el, w) => { put(el, 'width', `${r1(w)}px`); };
  // place a list: width w, at x, centred vertically in [y0, y1], scaled down if it does not fit
  function placeList(el, x, w, y0, y1, compactAt) {
    el.classList.remove('compact'); el._c = {}; el.style.width = `${w}px`;
    let h = el.offsetHeight;
    if (compactAt !== undefined && h > compactAt) { el.classList.add('compact'); h = el.offsetHeight; }
    const s = Math.min(1, (y1 - y0) / h);
    return { x, y: y0 + Math.max(0, (y1 - y0 - h * s) / 2), s, h };
  }
  // ring slot i at rotation rot (radians): centre of the dish
  const slotC = (i, rot) => { const a = -Math.PI / 2 + i * Math.PI / 3 + rot; return { x: L.cx + Math.cos(a) * L.R, y: L.cy + Math.sin(a) * L.R, ux: Math.cos(a), uy: Math.sin(a) }; };

  function layout() {
    [...stage.querySelectorAll('*')].forEach((el) => { el._c = {}; el.style.transform = ''; el.style.visibility = ''; el.style.clipPath = ''; });
    VW = root.clientWidth; VH = stage.clientHeight; mob = VW <= 760;
    const K = mob ? 1 : clamp(Math.min(VW / 1440, VH / 860), 1, 1.3); L.K = K;
    root.style.fontSize = `${16 * K}px`;
    TOP = bar.offsetHeight;
    const pad = mob ? 16 : Math.min(56, Math.max(24, VW * 0.035)); L.pad = pad;
    const AV = VH - TOP; L.AV = AV;

    // ---- hero: the word, the plate in front of its lower half, copy in the bottom corners
    word.style.fontSize = '200px';
    let fs = (VW - pad * 2) * (mob ? 0.94 : 0.86) / word.scrollWidth * 200;
    fs = Math.min(fs, AV * (mob ? 0.17 : 0.4) / 0.82);
    word.style.fontSize = `${fs}px`; L.fs = fs; L.cap = capH(fs);
    L.bl = word.querySelector('.bl').offsetTop;
    L.ww = word.scrollWidth; L.wx = (VW - L.ww) / 2;
    const sfs = Math.max(15, fs * (mob ? 0.2 : 0.15));
    wTop.style.fontSize = wBot.style.fontSize = `${r1(sfs)}px`;
    heroL.classList.remove('m'); fitW(heroL, mob ? VW - pad * 2 : Math.min(430 * K, VW * 0.3));
    heroR.style.textAlign = mob ? 'left' : '';
    heroR.querySelectorAll('div').forEach((d) => { d.style.justifyContent = mob ? 'flex-start' : ''; });
    const hlH = heroL.offsetHeight, hrH = heroR.offsetHeight;
    let PW;
    if (mob) {
      L.BY = TOP + 14 + wTop.offsetHeight + 8 + L.cap;
      const room = VH - (L.BY - L.cap * 0.28) - hlH - hrH - 48;
      PW = Math.max(150, Math.min(VW - pad * 2, room / (PL[1] / PL[0])));
      L.plate = R((VW - PW) / 2, L.BY - L.cap * 0.28, PW, PW * PL[1] / PL[0]);
      L.heroL = { x: pad, y: L.plate.y + L.plate.h + 14 };
      L.heroR = { x: pad, y: L.heroL.y + hlH + 12 };
    } else {
      L.BY = TOP + AV * 0.56;
      PW = Math.min(VW * 0.36, (VH - 48 - (L.BY - L.cap * 0.55)) / (PL[1] / PL[0]), AV * 0.62 / (PL[1] / PL[0]));
      const PH = PW * PL[1] / PL[0];
      L.plate = R((VW - PW) / 2, Math.min(L.BY - L.cap * 0.55, VH - 30 - PH), PW, PH);
      L.heroL = { x: pad, y: VH - 40 - hlH };
      L.heroR = { x: VW - pad - heroR.offsetWidth, y: VH - 40 - hrH };
    }
    L.PW = PW;
    at(word, L.wx, L.BY - L.bl);
    L.wTop = { x: L.wx + fs * 0.03, y: L.BY - L.cap - wTop.offsetHeight - fs * 0.06 };
    L.wBot = { x: L.wx + L.ww - wBot.offsetWidth - fs * 0.02, y: L.BY + fs * 0.05 };
    if (mob) L.wBot = { x: L.wx + L.ww - wBot.offsetWidth, y: L.wTop.y };
    const px0 = L.plate.x + L.plate.w * 0.08, px1 = L.plate.x + L.plate.w * 0.95;
    L.covered = chars.map((c) => { const a = L.wx + c.offsetLeft, b = a + c.offsetWidth; return b > px0 + 8 && a < px1 - 8 && L.plate.y < L.BY - 4; });
    // the drifting pounded yam: a blank corner above the word
    {
      const top = TOP + 10, room = (mob ? L.wTop.y : L.BY - L.cap) - 12 - top;
      const dw = Math.max(0, Math.min(mob ? 0 : 150 * K, room / (YM[1] / YM[0])));
      L.drift = R(VW - pad - dw - VW * 0.05, top + Math.max(0, (room - dw * YM[1] / YM[0]) / 2), dw, dw * YM[1] / YM[0]);
    }
    // the plate on its own: the word has gone, it grows to the middle and its parts get pinned; its copy beside it
    if (mob) {
      plateCopy.style.width = `${VW - pad * 2}px`;
      L.pc = { x: pad, y: VH - 14 - plateCopy.offsetHeight, s: 1 };
      const top = TOP + 74, room = L.pc.y - 20 - top;
      const pw = Math.min(VW - pad * 2, room / (PL[1] / PL[0]));
      L.plate2 = R((VW - pw) / 2, top + Math.max(0, (room - pw * PL[1] / PL[0]) / 2), pw, pw * PL[1] / PL[0]);
    } else {
      const pw = Math.min(VW * 0.44, AV * 0.66 / (PL[1] / PL[0]));
      const ph = pw * PL[1] / PL[0];
      L.plate2 = R((VW - pw) / 2 + VW * 0.06, TOP + (AV - ph) / 2 + AV * 0.04, pw, ph);
      plateCopy.style.width = `${Math.min(400 * K, VW * 0.26)}px`;
      L.pc = { x: pad, y: VH - 48 - plateCopy.offsetHeight, s: 1 };
    }
    // where the two frames grow from: the bowl and the yam on the grown plate
    L.gA = C(L.plate2.x + L.plate2.w * BOWL.x, L.plate2.y + L.plate2.h * BOWL.y, L.plate2.w * BOWL.d);
    L.gB = C(L.plate2.x + L.plate2.w * YAMP.x, L.plate2.y + L.plate2.h * YAMP.y, L.plate2.w * YAMP.d);

    // ---- pair: two frames apart, the swallow list between (phones: frames on top, list under)
    if (mob) {
      const dc = Math.min((VW - pad * 2 - 14) / 2, AV * 0.25);
      L.pB = C(pad + dc / 2, TOP + 8 + dc / 2, dc); L.pA = C(VW - pad - dc / 2, TOP + 8 + dc / 2, dc);
      L.sw = placeList(swal, pad, VW - pad * 2, TOP + 8 + dc + 16, VH - 16, 0);
    } else {
      const lw = Math.min(400 * K, VW * 0.3), gap = VW * 0.045;
      const dc = Math.min(AV * 0.56, (VW - lw - gap * 2 - pad * 2) / 2);
      const cy = TOP + AV / 2;
      L.pB = C(VW / 2 - lw / 2 - gap - dc / 2, cy, dc); L.pA = C(VW / 2 + lw / 2 + gap + dc / 2, cy, dc);
      L.sw = placeList(swal, (VW - lw) / 2, lw, TOP + 16, VH - 24, AV - 40);
    }

    // ---- soups: the pot big, the swallow parked on its rim, the list beside (phones: under)
    {
      let dA, cx, cy;
      if (mob) {
        dA = Math.min(VW - pad * 2 - 44, AV * 0.34); cx = pad + dA / 2 + 4; cy = TOP + 8 + dA / 2;
      } else {
        dA = Math.min(AV - 80, VW * 0.4); cx = pad + VW * 0.03 + dA / 2; cy = TOP + AV / 2;
      }
      L.sA = C(cx, cy, dA);
      const ang = mob ? 0.55 : 0.7, dB = dA * (mob ? 0.34 : 0.3);
      L.sB = C(cx + Math.cos(ang) * dA * 0.5, cy + Math.sin(ang) * dA * 0.5, dB);
      if (mob) L.so = placeList(soups, pad, VW - pad * 2, TOP + 8 + dA + dB * 0.3 + 10, VH - 14, 0);
      else {
        const lx = cx + dA * 0.5 + dB * 0.5 + VW * 0.05, lw = Math.min(460 * K, VW - lx - pad);
        L.so = placeList(soups, lx, lw, TOP + 16, VH - 20, AV - 40);
      }
    }

    // ---- peak: the round table; copy on the left (phones: under)
    {
      const tg = dTags[0]; const tagH = tg.offsetHeight || 34; L.tagH = tagH;
      if (mob) {
        L.R = Math.min((VW - pad * 2) / 2.9, AV * 0.17); L.dd = L.R * 0.8;
        L.cx = VW / 2; L.cy = TOP + 8 + tagH + 6 + L.dd / 2 + L.R;
        L.pk = placeList(peakCopy, pad, VW - pad * 2, L.cy + L.R + L.dd / 2 + tagH + 18, VH - 14, 0);
      } else {
        const cw = Math.min(400 * K, VW * 0.27);
        const x0 = pad + cw + VW * 0.05, x1 = VW - pad;
        L.R = Math.min((AV - 2 * tagH - 34) / 2.8, (x1 - x0) / 2.9); L.dd = L.R * 0.8;
        L.cx = (x0 + x1) / 2; L.cy = TOP + AV / 2;
        L.pk = placeList(peakCopy, pad, cw, TOP + 16, VH - 24);
      }
      L.hw = L.R * 1.02; L.hh = L.hw * YM[1] / YM[0];
      L.hubC = C(L.cx, L.cy, L.R * 0.62);       // the swallow frame's size in the middle, before the yam steps out
      dishes.forEach((d) => { d.style.width = d.style.height = `${r1(L.dd)}px`; });
      // tags: measured once, set centred under (or over) their dish
      L.tw = [tag0, ...dTags].map((t) => t.offsetWidth);
    }

    // ---- rice and fish: the list on the left, jollof up and the whole tilapia down on the right (phones: plates on top)
    {
      if (mob) {
        L.rc = placeList(rice, pad, VW - pad * 2, VH - 14 - 230, VH - 14, 0);
        const room = L.rc.y - TOP - 20;
        const jw = Math.min(VW * 0.72, room * 0.46 / (JO[1] / JO[0])), fw = Math.min(VW * 0.84, room * 0.48 / (FI[1] / FI[0]));
        L.jR = R(pad, TOP + 34, jw, jw * JO[1] / JO[0]);
        L.fR = R(VW - pad - fw, L.jR.y + L.jR.h + Math.max(4, room - L.jR.h - fw * FI[1] / FI[0] - 24), fw, fw * FI[1] / FI[0]);
      } else {
        const cw = Math.min(380 * K, VW * 0.26);
        L.rc = placeList(rice, pad, cw, TOP + 16, VH - 24);
        const x0 = pad + cw + VW * 0.05, x1 = VW - pad, aw = x1 - x0;
        const jw = Math.min(aw * 0.6, AV * 0.46 / (JO[1] / JO[0])), fw = Math.min(aw * 0.7, AV * 0.44 / (FI[1] / FI[0]));
        L.jR = R(x0 + aw * 0.02, TOP + AV * 0.1, jw, jw * JO[1] / JO[0]);
        L.fR = R(x1 - fw, VH - AV * 0.09 - fw * FI[1] / FI[0], fw, fw * FI[1] / FI[0]);
      }
    }

    // ---- specials: the tilapia stays as Friday's plate, the day list beside it (phones: plate on top, list under)
    {
      if (mob) {
        L.dy = placeList(days, pad, VW - pad * 2, VH - 14 - Math.min(AV * 0.66, 520), VH - 14, 0);
        const fw = Math.min(VW - pad * 2, (L.dy.y - TOP - 16) / (FI[1] / FI[0]));
        L.fS = R((VW - fw) / 2, TOP + 6 + Math.max(0, (L.dy.y - TOP - 16 - fw * FI[1] / FI[0]) / 2), fw, fw * FI[1] / FI[0]);
      } else {
        const fw = Math.min(VW * 0.46, AV * 0.62 / (FI[1] / FI[0]));
        L.fS = R(VW - pad - VW * 0.02 - fw, TOP + (AV - fw * FI[1] / FI[0]) / 2, fw, fw * FI[1] / FI[0]);
        const lx = pad + VW * 0.03, lw = Math.min(540 * K, L.fS.x - VW * 0.05 - lx);
        L.dy = placeList(days, lx, lw, TOP + 16, VH - 24, AV - 40);
      }
    }
    // pins: the pill's size, measured once
    pins.forEach((q) => { q.w = q.pill.offsetWidth; q.h = q.pill.offsetHeight; });

    // ---- close: the thread; the plate and the word come back beside (phones: above)
    {
      thread.classList.remove('compact'); thread._c = {};
      if (mob) {
        thread.classList.add('compact');
        const tw = VW - pad * 2; thread.style.width = `${tw}px`;
        const th = thread.offsetHeight, s = Math.min(1, (AV - 110) / th);
        L.th = { x: pad, y: VH - 10 - th * s, s, h: th * s };
        // the word on top, the plate under it, overlapping only the letters' feet
        const room = L.th.y - TOP - 12;
        const ws = Math.min((VW - pad * 2) / L.ww, room * 0.3 / L.cap), capS = L.cap * ws;
        const by = TOP + 4 + capS;
        const ph = Math.max(40, room - capS * 0.82 - 4), pw = Math.min(VW - pad * 2, ph * PL[0] / PL[1]);
        L.cWord = { x: (VW - L.ww * ws) / 2, s: ws, by };
        L.cPlate = R((VW - pw) / 2, by - capS * 0.18, pw, pw * PL[1] / PL[0]);
      } else {
        const tw = Math.min(470 * L.K, VW * 0.38); thread.style.width = `${tw}px`;
        let th = thread.offsetHeight;
        if (th > AV - 30) { thread.classList.add('compact'); th = thread.offsetHeight; }
        const s = Math.min(1, (AV - 30) / th);
        L.th = { x: VW - pad - VW * 0.03 - tw * s, y: TOP + Math.max(10, (AV - th * s) / 2), s, h: th * s };
        const lx0 = pad, lx1 = L.th.x - VW * 0.05, lw = lx1 - lx0;
        const ws = Math.min(lw * 0.96 / L.ww, AV * 0.32 / L.cap);
        const pw = Math.min(lw * 0.72, AV * 0.5 / (PL[1] / PL[0]));
        const by = TOP + AV * 0.5;
        L.cWord = { x: lx0 + (lw - L.ww * ws) / 2, s: ws, by };
        L.cPlate = R(lx0 + (lw - pw) / 2, by - L.cap * ws * 0.42, pw, pw * PL[1] / PL[0]);
        if (L.cPlate.y + L.cPlate.h > VH - 20) L.cPlate.y = VH - 20 - L.cPlate.h;
      }
      L.slot = { dx: slot.offsetLeft * L.th.s, dy: slot.offsetTop * L.th.s, w: slot.offsetWidth * L.th.s, h: slot.offsetHeight * L.th.s };
    }
    {
      const b = cta.getBoundingClientRect();
      if (!cta.classList.contains('travel')) L.ctaHome = { x: b.left, y: b.top, w: b.width, h: b.height };
    }
    plate.style.width = `${r1(L.plate.w)}px`;
    vis(plus, false);
    draw(p, performance.now() / 1000);
  }

  // a block of parts moving in from below and out over the top, one part after another, each off-screen at its ends
  function listMove(el, parts, pos, tin, tout) {
    const on = tin > 0 && tout < 1;
    vis(el, on);
    if (!on) return;
    at(el, pos.x, pos.y, pos.s);
    const n = parts.length;
    parts.forEach((pt, i) => {
      const top = pos.y + pt.offsetTop * pos.s, h = pt.offsetHeight * pos.s;
      const a = EO(clamp(tin * 1.5 - i * (0.5 / n))), b = EI(clamp(tout * 1.5 - i * (0.5 / n)));
      const dy = (1 - a) * (VH + 20 - top) - b * (top + h + 20);
      put(pt, 'transform', dy ? `translate3d(0,${r1(dy / pos.s)}px,0)` : 'none');
    });
  }

  function frameLoop(now) {
    const doc = root.scrollHeight - innerHeight;
    pT = forced !== null ? forced : clamp(scrollY / Math.max(1, doc));
    p += (pT - p) * (reduced.matches ? 1 : 0.16);
    if (Math.abs(pT - p) < 0.00002) p = pT;
    lean.x += (leanT.x - lean.x) * 0.12; lean.y += (leanT.y - lean.y) * 0.12;
    draw(p, (now - t0) / 1000);
    requestAnimationFrame(frameLoop);
  }

  function draw(p, time) {
    const still = reduced.matches;
    const breath = still ? 0 : Math.sin(time * 1.5);
    const lx = still || mob ? 0 : lean.x, ly = still || mob ? 0 : lean.y;

    // ---- hero copy leaves down, the word's letters leave over the top, one after another
    const ho = E3(seg(p, ...T.heroOut));
    at(heroL, L.heroL.x, L.heroL.y + ho * (VH - L.heroL.y + 20)); vis(heroL, ho < 1);
    at(heroR, L.heroR.x, L.heroR.y + ho * (VH - L.heroR.y + 20)); vis(heroR, ho < 1);
    const wo = seg(p, ...T.wordOut), back = E3(seg(p, ...T.back));
    const inClose = back > 0;
    const ws = inClose ? lerp(1, L.cWord.s, 1) : 1;
    const wX = inClose ? L.cWord.x : L.wx, wBY = inClose ? L.cWord.by : L.BY;
    const wordOn = wo < 1 || back > 0;
    vis(word, wordOn);
    if (wordOn) {
      at(word, wX, wBY - L.bl * ws, ws);
      put(word, 'transformOrigin', '0 0');
      const n = chars.length;
      chars.forEach((c, i) => {
        let dy = 0;
        if (!inClose) dy = -EI(clamp(wo * 1.6 - i * (0.6 / n))) * (wBY + 40);
        else dy = -(1 - EO(clamp(back * 1.5 - (n - 1 - i) * (0.5 / n)))) * (wBY + 40);
        const hold = inClose ? back >= 1 : wo <= 0;
        const sway = !still && hold && !inClose && L.covered[i] ? Math.sin(time * 1.6 + i * 0.9) * 2.6 : 0;
        put(c, 'transform', `translate3d(0,${r1(dy / ws)}px,0)${sway ? ` rotate(${sway.toFixed(2)}deg)` : ''}`);
      });
    }
    {
      const a = EI(seg(p, T.wordOut[0], T.wordOut[1] - 0.02));
      if (inClose) {
        const k = 1 - EO(seg(p, T.back[0] + 0.02, T.back[1]));
        const x = L.cWord.x + L.fs * 0.03 * L.cWord.s, y = L.cWord.by - L.cap * L.cWord.s - wTop.offsetHeight * L.cWord.s - L.fs * 0.06 * L.cWord.s;
        at(wTop, x, y - k * (y + 60), L.cWord.s); put(wTop, 'transformOrigin', '0 0'); vis(wTop, k < 1 && !mob);
        vis(wBot, false);
      } else {
        at(wTop, L.wTop.x, L.wTop.y - a * (L.wTop.y + 60)); put(wTop, 'transformOrigin', '0 0'); vis(wTop, a < 1);
        at(wBot, L.wBot.x + (mob ? 0 : a * (VW - L.wBot.x + 20)), L.wBot.y - (mob ? a * (L.wBot.y + 60) : 0)); vis(wBot, a < 1);
      }
    }

    // ---- the drifting yam: hero only, slides off the right edge
    {
      const d = L.drift; const out = E3(seg(p, T.heroOut[0], T.heroOut[1]));
      vis(drift, d.w > 1 && out < 1);
      if (d.w > 1 && out < 1) {
        put(drift, 'width', `${r1(d.w)}px`);
        const bob = still ? 0 : Math.sin(time * 0.7) * 6, rot = still ? 0 : Math.sin(time * 0.45) * 5;
        put(drift, 'transform', `translate3d(${r1(d.x + out * (VW - d.x + 30))}px,${r1(d.y + bob)}px,0) rotate(${(rot - 8).toFixed(2)}deg)`);
      }
    }

    // ---- the plate: breathes and leans; the frames grow over it and it shrinks under them; it comes back for the close
    const g = E3(seg(p, ...T.grow)), ap = E3(seg(p, ...T.apart));
    {
      const pu = E3(seg(p, ...T.plateUp));
      let r = rl(L.plate, L.plate2, pu), on = g < 1, hold = g <= 0 && pu <= 0;
      if (inClose) { r = rl(R(-L.cPlate.w - 40, L.cPlate.y + 40, L.cPlate.w, L.cPlate.h), L.cPlate, back); on = true; hold = back >= 1; }
      else if (g > 0) {
        const P2 = L.plate2;
        const mid = { x: (L.gA.x + L.gA.w / 2 + L.gB.x + L.gB.w / 2) / 2, y: (L.gA.y + L.gA.h / 2 + L.gB.y + L.gB.h / 2) / 2 };
        const s = lerp(1, 0.3, g);
        r = R(lerp(P2.x, mid.x - P2.w * s / 2, g), lerp(P2.y, mid.y - P2.h * s / 2, g), P2.w * s, P2.h * s);
      }
      L.plateNow = r;
      vis(plate, on);
      if (on) {
        put(plate, 'width', `${r1(r.w)}px`);
        const breathe = hold && !still ? 1 + breath * 0.012 : 1;
        let extra = '';
        if (hold && !mob && !still) extra = ` perspective(1200px) rotateX(${(-ly * 8).toFixed(2)}deg) rotateY(${(lx * 11).toFixed(2)}deg)`;
        put(plate, 'transformOrigin', '50% 60%');
        put(plate, 'transform', `translate3d(${r1(r.x)}px,${r1(r.y)}px,0)${extra}${breathe !== 1 ? ` scale(${breathe.toFixed(4)})` : ''}`);
      }
      const k = inClose ? back : 1 - g;
      const w = r.w * 0.9;
      put(plateSh, 'width', `${r1(w)}px`); put(plateSh, 'height', `${r1(w * 0.14)}px`);
      at(plateSh, r.x + (r.w - w) / 2, r.y + r.h - w * 0.09); vis(plateSh, on && k > 0.02);
    }

    // ---- frame A: the pot. grows out of the bowl, parts right, grows big for the soups, becomes the table's first dish
    const tp = E3(seg(p, ...T.toPot)), tr = E3(seg(p, ...T.toRing)), rot = E3(seg(p, ...T.turn)) * (2 * Math.PI / 3);
    const oo = seg(p, ...T.out);
    const outOf = (i) => EI(clamp(oo * 1.4 - i * 0.07));       // dish i's way out past the edge
    {
      let r;
      if (tr > 0) { const s = slotC(0, rot); r = rl(L.sA, C(s.x, s.y, L.dd), tr); }
      else if (tp > 0) r = rl(L.pA, L.sA, tp);
      else if (ap > 0) r = rl(L.gA, L.pA, ap);
      else r = rl(C(L.gA.x + L.gA.w / 2, L.gA.y + L.gA.h / 2, 0), L.gA, g);
      let dx = 0, dy = 0;
      if (oo > 0) { const s = slotC(0, rot), k = outOf(0) * (Math.max(VW, VH) * 0.9); dx = s.ux * k; dy = s.uy * k; }
      box(cA, R(r.x + dx, r.y + dy, r.w, r.h));
      vis(cA, g > 0 && outOf(0) < 1);
      roll(aImgs[1], E3(seg(p, ...T.roll1)));
      roll(aImgs[2], E3(seg(p, ...T.roll2)));
      // its tag on the table
      const ti = EO(seg(p, T.toRing[1] - 0.02, T.toRing[1] + 0.03));
      placeTag(tag0, 0, R(r.x + dx, r.y + dy, r.w, r.h), rot, ti, tr >= 1 && outOf(0) < 1);
    }

    // ---- frame B: the swallow. grows out of the yam, parts left, parks on the pot's rim, moves to the middle
    const st = E3(seg(p, ...T.step));
    {
      let r;
      if (tr > 0) r = rl(L.sB, L.hubC, tr);
      else if (tp > 0) r = rl(L.pB, L.sB, tp);
      else if (ap > 0) r = rl(L.gB, L.pB, ap);
      else r = rl(C(L.gB.x + L.gB.w / 2, L.gB.y + L.gB.h / 2, 0), L.gB, g);
      if (st > 0) { const d = r.w * (1 - st); r = C(r.x + r.w / 2, r.y + r.h / 2, d); }   // shrinks away behind the yam stepping out
      box(cB, r);
      vis(cB, g > 0 && st < 1);
    }

    // ---- the yam steps out of frame B into the middle of the table, and slides off left when the table clears
    {
      const on = st > 0 && oo < 1;
      vis(hub, on); vis(hubSh, on);
      if (on) {
        const k = EI(clamp(oo * 1.3));
        const w0 = L.hubC.w * 0.9, w = lerp(w0, L.hw, st), h = w * YM[1] / YM[0];
        const x = L.cx - w / 2 - k * (L.cx + w), y = L.cy - h / 2;
        put(hub, 'width', `${r1(w)}px`);
        const breathe = !still && st >= 1 && k <= 0 ? 1 + breath * 0.015 : 1;
        put(hub, 'transformOrigin', '50% 60%');
        put(hub, 'transform', `translate3d(${r1(x)}px,${r1(y)}px,0) rotate(${(-6 + (still ? 0 : Math.sin(time * 0.5) * 2)).toFixed(2)}deg)${breathe !== 1 ? ` scale(${breathe.toFixed(4)})` : ''}`);
        const sw = w * 0.92;
        put(hubSh, 'width', `${r1(sw)}px`); put(hubSh, 'height', `${r1(sw * 0.16)}px`);
        at(hubSh, x + (w - sw) / 2, y + h - sw * 0.1);
      }
    }

    // ---- the other five dishes: served onto the ring from beyond the edges, turn with it, leave the same way
    const sv = seg(p, ...T.serve);
    dishes.forEach((d, j) => {
      const i = j + 1;
      const a = EO(clamp(sv * 1.35 - j * 0.09));
      const s = slotC(i, rot);
      const far = (1 - a) * (Math.max(VW, VH) * 0.95) + outOf(i) * (Math.max(VW, VH) * 0.95);
      const set = 1 + 0.14 * (1 - a) * (a > 0 ? 1 : 0);
      const x = s.x + s.ux * far - L.dd / 2, y = s.y + s.uy * far - L.dd / 2;
      const on = a > 0 && outOf(i) < 1;
      vis(d, on);
      if (on) at(d, x, y, set);
      placeTag(dTags[j], i, R(x, y, L.dd, L.dd), rot, EO(clamp(sv * 1.35 - j * 0.09 - 0.12)), on, true);
    });

    // ---- peak copy
    listMove(peakCopy, pkParts, L.pk, seg(p, ...T.pkIn), seg(p, ...T.pkOut));

    // ---- rice and fish: jollof comes in from the left, the tilapia from the right; jollof leaves left again, the
    // tilapia moves over to be Friday's plate, then sinks under the thread
    const ri = E3(seg(p, ...T.riceIn)), ts = E3(seg(p, ...T.toSpec)), upk = E3(seg(p, ...T.up));
    {
      let r = R(L.jR.x - (1 - ri) * (L.jR.x + L.jR.w + 40), L.jR.y, L.jR.w, L.jR.h);
      if (ts > 0) r = R(L.jR.x - EI(ts) * (L.jR.x + L.jR.w + 40), L.jR.y, L.jR.w, L.jR.h);
      cutAt(jollof, jollofSh, r, ri > 0 && ts < 1, !still && ri >= 1 && ts <= 0 ? Math.sin(time * 1.3) * 0.01 : 0);
      L.jNow = r;
    }
    {
      let r = R(L.fR.x + (1 - ri) * (VW - L.fR.x + 40), L.fR.y, L.fR.w, L.fR.h);
      if (ts > 0) r = rl(L.fR, L.fS, ts);
      if (upk > 0) r = R(r.x, r.y + upk * (VH - r.y + 40), r.w, r.h);
      cutAt(fish, fishSh, r, ri > 0 && upk < 1, !still && ((ri >= 1 && ts <= 0) || (ts >= 1 && upk <= 0)) ? Math.sin(time * 1.3 + 1) * 0.01 : 0);
      L.fNow = r;
    }
    listMove(rice, rcParts, L.rc, seg(p, ...T.rcIn), seg(p, ...T.rcOut));
    listMove(plateCopy, pcParts, L.pc, seg(p, ...T.pcIn), seg(p, ...T.pcOut));

    // ---- pins: drawn out of a dot on the food, retracted back into it
    let nh = 0, nr = 0;
    pins.forEach((q) => {
      let k, r;
      if (q.g === 'h') { k = Math.min(EO(clamp(seg(p, ...T.pinH) * 1.5 - nh * 0.2)), 1 - EI(seg(p, ...T.pinHOut))); r = L.plateNow; nh++; }
      else { k = Math.min(EO(clamp(seg(p, ...T.pinR) * 1.6 - nr * 0.13)), 1 - EI(seg(p, ...T.pinROut))); r = q.g === 'j' ? L.jNow : L.fNow; nr++; }
      pinAt(q, r, mob && !q.m ? 0 : k);
    });

    // ---- the lists
    listMove(swal, swParts, L.sw, seg(p, ...T.swIn), seg(p, ...T.swOut));
    listMove(soups, soParts, L.so, seg(p, ...T.soIn), seg(p, ...T.soOut));
    listMove(days, dyParts, L.dy, seg(p, ...T.dyIn), seg(p, ...T.dyOut));

    // ---- the thread rises over the frame; its messages come in one by one
    {
      const up = E3(seg(p, ...T.up));
      vis(thread, up > 0);
      if (up > 0) {
        at(thread, L.th.x, L.th.y + (1 - up) * (VH - L.th.y + 40), L.th.s);
        const m = seg(p, ...T.msgs), n = msgs.length;
        msgs.forEach((el, i) => {
          const k = EO(clamp(m * 1.5 - i * (0.5 / n)));
          const out = el.classList.contains('out');
          const dx = (1 - k) * (out ? 1 : -1) * (thread.offsetWidth + 20) * L.th.s;
          put(el, 'transform', k >= 1 ? 'none' : `translate3d(${r1(dx / L.th.s)}px,0,0)`);
        });
      }
    }

    // the one CTA leaves the bar's corner and lands in the thread's slot
    const tk = E3(seg(p, ...T.cta));
    if (tk <= 0) {
      if (cta.classList.contains('travel')) { cta.classList.remove('travel'); ['left', 'top', 'width', 'height', 'fontSize'].forEach((x) => { cta.style[x] = ''; }); cta._c = {}; }
    } else {
      if (!cta.classList.contains('travel')) cta.classList.add('travel');
      const h0 = L.ctaHome, sx = L.th.x + L.slot.dx, sy = L.th.y + L.slot.dy;
      const arc = Math.sin(tk * Math.PI) * Math.min(90, VW * 0.06);
      put(cta, 'left', `${r1(lerp(h0.x, sx, tk) - arc)}px`); put(cta, 'top', `${r1(lerp(h0.y, sy, tk))}px`);
      put(cta, 'width', `${r1(lerp(h0.w, L.slot.w, tk))}px`); put(cta, 'height', `${r1(lerp(h0.h, L.slot.h, tk))}px`);
      put(cta, 'fontSize', `${lerp(mob ? 14 : 15.2, 16.8 * Math.min(1, L.th.s + 0.1), tk).toFixed(2)}px`);
    }
  }

  function cutAt(el, sh, r, on, bob) {
    vis(el, on); vis(sh, on);
    if (!on) return;
    put(el, 'width', `${r1(r.w)}px`);
    put(el, 'transformOrigin', '50% 70%');
    put(el, 'transform', `translate3d(${r1(r.x)}px,${r1(r.y)}px,0)${bob ? ` scale(${(1 + bob).toFixed(4)})` : ''}`);
    const w = r.w * 0.86;
    put(sh, 'width', `${r1(w)}px`); put(sh, 'height', `${r1(w * 0.12)}px`);
    at(sh, r.x + (r.w - w) / 2, r.y + r.h - w * 0.08);
  }
  function pinAt(q, r, k) {
    vis(q.el, k > 0);
    if (!(k > 0) || !r) return;
    const tx = r.x + r.w * q.fx, ty = r.y + r.h * q.fy;
    let ex = tx + q.dx * r.w, ey = ty + q.dy * r.w;
    ex = clamp(ex, L.pad + q.w / 2, VW - L.pad - q.w / 2); ey = clamp(ey, TOP + q.h / 2 + 4, VH - q.h / 2 - 8);
    const len = Math.hypot(ex - tx, ey - ty), ang = Math.atan2(ey - ty, ex - tx);
    const a = EO(clamp(k * 1.4)), b = EO(clamp(k * 1.6 - 0.45));
    at(q.el, tx, ty);
    put(q.dot, 'transform', `scale(${clamp(k * 4).toFixed(3)})`);
    put(q.ln, 'width', `${r1(len)}px`);
    put(q.ln, 'transform', `rotate(${ang.toFixed(4)}rad) scaleX(${a.toFixed(4)})`);
    const px = (ex - tx) * a - q.w / 2, py = (ey - ty) * a - q.h / 2;
    put(q.pill, 'transformOrigin', '50% 50%');
    put(q.pill, 'transform', `translate3d(${r1(px)}px,${r1(py)}px,0) scale(${lerp(0.15, 1, b).toFixed(4)})`);
  }

  // a dish's name and price: under the dish on the lower half of the table, over it on the upper half; slides in
  // from the dish's own side and travels with it
  function placeTag(tg, i, r, rot, k, on, inDish) {
    vis(tg, on && k > 0);
    if (!(on && k > 0)) return;
    const s = slotC(i, rot), w = L.tw[i], h = L.tagH;
    // clamped against the dish's resting place on the ring, so the tag always travels with its dish
    const below = s.uy > -0.2, rx = s.x - L.dd / 2;
    const shift = clamp(rx + L.dd / 2 - w / 2, L.pad, VW - L.pad - w) - (rx + L.dd / 2 - w / 2);
    let x = r.x + r.w / 2 - w / 2 + shift, y = below ? r.y + r.h + 6 : r.y - h - 6;
    const dx = (1 - k) * (s.ux >= 0 ? 1 : -1) * 60;
    if (inDish) { x -= r.x; y -= r.y; }      // a dish's tag lives inside the dish
    put(tg, 'transform', `translate3d(${r1(x + dx)}px,${r1(y)}px,0)`);
    put(tg, 'clipPath', k >= 1 ? 'none' : `inset(0 ${s.ux >= 0 ? 0 : r1((1 - k) * 100)}% 0 ${s.ux >= 0 ? r1((1 - k) * 100) : 0}% round 999px)`);
  }

  function start() {
    layout();
    if (forced !== null) {
      const doc = root.scrollHeight - innerHeight; scrollTo(0, forced * doc);
      p = pT = forced; draw(p, 0); forced = null;
    }
    if (!running) { running = true; requestAnimationFrame(frameLoop); }
  }

  // open now and today's special, from their Instagram hours (Tue to Fri 2pm to 9pm, Sat 2pm to 10pm), Houston time
  (function openNow() {
    try {
      const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false });
      const x = Object.fromEntries(f.formatToParts(new Date()).map((o) => [o.type, o.value]));
      const h = (+x.hour % 24) + +x.minute / 60, d = x.weekday;
      const HRS = { Tue: [14, 21], Wed: [14, 21], Thu: [14, 21], Fri: [14, 21], Sat: [14, 22] };
      const order = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const fmt = (v) => (v > 12 ? `${v - 12}pm` : `${v}am`);
      const nextOpen = () => { for (let k = 1; k <= 7; k++) { const dd = order[(order.indexOf(d) + k) % 7]; if (HRS[dd]) return dd === order[(order.indexOf(d) + 1) % 7] ? 'tomorrow' : { Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' }[dd]; } return ''; };
      let txt;
      if (HRS[d] && h >= HRS[d][0] && h < HRS[d][1]) txt = `Open now until ${fmt(HRS[d][1])}`;
      else if (HRS[d] && h < HRS[d][0]) txt = `Opens today at ${fmt(HRS[d][0])}`;
      else txt = `Closed now. Opens ${nextOpen()} at 2pm`;
      document.querySelectorAll('.open-now').forEach((el) => { el.textContent = txt; });
      const li = document.querySelector(`.days li[data-d="${d}"]`);
      if (li) li.classList.add('today');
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
