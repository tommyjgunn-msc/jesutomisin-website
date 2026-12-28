/* The place. A sky that keeps the same time as you, the moon, the far bank, and a pond that's empty until gunn pulls the plug.
   It's all flat colour. Where two colours meet, one breaks up into the other a pixel at a time, the way a woodblock printer
   wipes one ink out into another. There's one blue in it, and one red.
   ?hour=21 pretends it's nine in the evening. */
U.pond = {
  level: U.GROUND,                                    // how far up the screen the water has come, in rows
  wet: false, moving: false, swim: false,             // is there a pond ? is it on its way ? is he in it ?
  dip: U.DIP.eyes, lift: 1, drop: 0,                  // how much of him is out of the water, how far the pad has come up, and how far it has gone down
  low: 0,                                             // how much lower he floats, when there's a puzzle up and not much room
  mound: 0, wide: 4, slosh: 0, calm: 0,               // what the top of the water is doing
  out: false, tug: 0, squeeze: 1, times: 0,
};
U.place = (() => {
  'use strict';
  const { $, make, clamp, lerp, CALM, Q, sky, snd, gunn, wait, tween, ease, burst, puff, hopTo, pond, GROUND, ground, seat, stand, middle, sit, DIP } = U;

  /* ------------------------------------------------------------------ the inks
     top: the band along the top, which the bar is printed on. high, low: the sky. glow: what's coming up from behind the far bank, and how much of it.
     ink, link: what you can read on that sky. water: the top of it, the middle, the bottom. far: where it meets the bank */

  const PAPER = '#efe7d6', INK = '#101d3a';
  const SKIES = {
    dawn: { from: 5, top: '#1a3c69', high: '#9ab7c8', low: '#e5dcc8', glow: '#cf5439', much: .42, bank: '#3f6a94', ink: INK, link: '#173f86', moon: '#f8f2e5', water: ['#34679a', '#1b4a80', '#0e2347'], far: '#c5d3d5' },
    day: { from: 7, top: '#12305c', high: '#82abc6', low: '#dce1d7', glow: '#f3ecdc', much: .55, bank: '#38688f', ink: INK, link: '#133674', moon: '#f8f2e5', water: ['#2f6397', '#1b4a80', '#0e2347'], far: '#c9d8da' },
    dusk: { from: 16.5, top: '#0f2347', high: '#7f9cb9', low: '#ddd0b8', glow: '#c8432b', much: 1, bank: '#1b3660', ink: INK, link: '#132c62', moon: '#f9f1e0', water: ['#285788', '#173f70', '#0b1b3a'], far: '#cf6a4b' },
    night: { from: 19.5, top: '#081129', high: '#10264f', low: '#21477a', glow: '#5580ae', much: .6, bank: '#0a1836', ink: '#f3ecdc', link: '#f3ecdc', moon: '#f3ead2', water: ['#23507f', '#133058', '#070f24'], far: '#6d93b9' },
  };
  const hour = () => { const q = parseFloat(Q.get('hour')), d = new Date(); return q >= 0 && q < 24 ? q : d.getHours() + d.getMinutes() / 60; };
  const which = (h = hour()) => h < SKIES.dawn.from ? 'night' : Object.keys(SKIES).filter(k => SKIES[k].from <= h).pop();

  /* ------------------------------------------------------------------ printing */

  const pack = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
  const GRAIN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const grain = (x, y, t) => t * 16 > GRAIN[(y & 3) * 4 + (x & 3)] + .5;                 // is this pixel the second colour yet ?
  const hash = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  /* at(x, y) gives a packed colour, or 0 for nothing */
  function print(cv, w, h, at) {
    cv.width = w; cv.height = h; Object.assign(cv.style, { width: w * U.P + 'px', height: h * U.P + 'px' });
    const c = cv.getContext('2d'), im = c.createImageData(w, h), d = new Uint32Array(im.data.buffer);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = at(x, y);
    c.putImageData(im, 0, 0); return cv;
  }
  const mixed = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
  /* stops: [[row, colour], ...]. between two rows, one colour turns into the other. it goes by way of a few colours in between, so the grain stays soft */
  const ladder = (stops, by = 4) => {
    stops = stops.flatMap(([y, c], i) => { const n = stops[i + 1]; if (!n || n[1] === c) return [[y, c]]; return Array.from({ length: by }, (_, k) => [lerp(y, n[0], k / by), mixed(c, n[1], k / by)]); }); const s = stops.map(([y, c]) => [y, pack(c)]); return (x, y) => { let i = 0; while (i < s.length - 1 && y >= s[i + 1][0]) i++; const a = s[i], b = s[i + 1]; return b && y >= a[0] && grain(x, y, (y - a[0] + .5) / (b[0] - a[0])) ? b[1] : a[1]; };
  };

  const hill = x => 5 + Math.sin(x / 61 + 1.1) * 3 + Math.sin(x / 23 + 4) * 1.2;
  /* the light behind the bank, over whatever sky is there. t: 0 at the top of it, 1 where it meets the bank */
  const lit = s => { const c = [0, .34, .67, 1].map((k, i) => i ? pack(mixed(s.low, s.glow, k)) : 0); return (x, y, t) => { const v = clamp(t, 0, 1) ** 1.5 * s.much * 3, i = Math.min(2, Math.floor(v)); return grain(x, y, v - i) ? c[i + 1] : c[i]; }; };

  /* ------------------------------------------------------------------ the layers, from the back: the sky, the glow, the moon, then the bank and the water. everything but the sky and the moon moves with the water */

  const air = $('#air'), back = make('div', 'run'), face = make('canvas'), far = $('#far'), near = $('#near'), run = make('div', 'run'), fringe = $('#fringe');
  const glow = make('canvas'), land = make('canvas'), crest = make('canvas'), lake = make('canvas'), haze = make('canvas'), crest2 = make('canvas'), lake2 = make('canvas');
  const behindAll = make('div', 'behind'); behindAll.setAttribute('aria-hidden', 'true'); back.append(glow); behindAll.append(back, face); air.after(behindAll); far.append(land, crest, lake, haze); near.append(run); run.append(crest2, lake2);
  const UP = 46, CREST = 28;                                                             // how tall the glow is, and how tall a wave can be
  const T = { now: SKIES[which()], name: which() };

  /* the moon hangs in the middle. when the pond is full it comes up exactly far enough to cut it in two */
  const moon = () => { const r = Math.round(Math.min(U.C * .2, U.R * .17)); return { x: Math.round(U.C / 2), y: Math.round(U.R * .38), r }; };
  const horizon = () => { const m = moon(); return m.y + Math.round(m.r * .22); };
  const full = () => U.R - horizon();

  let inks = '';
  function size() {
    const { C, R } = U, m = moon(), left = U.OX + 'px';
    T.name = which(); const s = T.now = SKIES[T.name]; inks = T.name;
    const root = document.documentElement; root.dataset.sky = T.name;
    Object.entries({ top: s.top, 'sky-high': s.high, 'sky-low': s.low, 'on-sky': s.ink, 'sky-link': s.link, water: s.water[1], deep: s.water[2], horizon: horizon() * U.P + U.OY + 'px', seat: seat() * U.P + U.OY + 'px' }).forEach(([k, v]) => root.style.setProperty('--' + k, v));
    const theme = $('meta[name=theme-color]'); if (theme) theme.content = s.top;

    print(air, C, R, ladder([[0, s.high], [R * .16, s.high], [R * .62, s.low]], 6)); Object.assign(air.style, { left, top: U.OY + 'px' });
    const d = m.r * 2 + 1, white = pack(s.moon); print(face, d, d, (x, y) => (x - m.r) ** 2 + (y - m.r) ** 2 <= (m.r + .3) ** 2 ? white : 0); Object.assign(face.style, { left: (m.x - m.r) * U.P + U.OX + 'px', top: (m.y - m.r) * U.P + U.OY + 'px' });

    /* the band along the top wears away into the sky */
    const top = pack(s.top); print(fringe, C, 7, (x, y) => grain(x, y, 1 - (y + .5) / 7) ? top : 0); fringe.style.left = left;

    /* the far bank, with whatever light there is behind it */
    const light = lit(s), bank = pack(s.bank);
    print(glow, C, UP + 1, (x, y) => light(x, y, y / UP)); print(land, C, 12, (x, y) => 11 - y <= hill(x) ? bank : 0); Object.assign(glow.style, { left, top: -UP * U.P + 'px' }); Object.assign(land.style, { left, top: -11 * U.P + 'px' });

    const depth = full(), body = ladder([[0, s.water[0]], [depth * .2, s.water[1]], [depth * .34, s.water[1]], [depth - GROUND - 2, s.water[2]]]);
    [lake, lake2].forEach(cv => { print(cv, C, R, body); Object.assign(cv.style, { left, top: 0 }); });
    const pale = pack(s.far); print(haze, C, 12, (x, y) => grain(x, y, .95 * (1 - (y + .5) / 12) ** 1.4) ? pale : 0); Object.assign(haze.style, { left, top: 0 });
    [crest, crest2].forEach(cv => { cv.width = C; cv.height = CREST; Object.assign(cv.style, { left, top: -CREST * U.P + 'px', width: C * U.P + 'px', height: CREST * U.P + 'px' }); });
    near.style.height = ground() * U.P + U.OY + 'px';
    pond.low = pond.wet && pond.swim ? sink() : 0; tones();
    if (pond.wet && !pond.moving) pond.level = full();
    at = null; put();
  }

  /* how much lower he goes for a puzzle, in rows */
  const sink = () => U.H < 700 ? clamp(Math.round((700 - U.H) / U.P / 2), 0, U.small() ? 24 : 14) : 0;
  /* the colour of the water where the paper ends, and behind what he says */
  function tones() {
    const s = T.now, depth = full(), root = document.documentElement.style, tone = row => mixed(s.water[1], s.water[2], clamp((row - horizon() - depth * .34) / (depth * .66 - GROUND - 2), 0, 1)), under = tone(U.brim()), ink = pack(under), wet = make('canvas');
    print(wet, 4, 16, (x, y) => grain(x, y, (y + .5) / 16) ? ink : 0); root.setProperty('--under', under); root.setProperty('--words', tone(seat() + 18)); root.setProperty('--wet-edge', `url(${wet.toDataURL()})`);
  }

  /* the water goes wherever its level says. it moves by single screen pixels, not by big ones, so it's smooth */
  let at = null; const dpr = () => window.devicePixelRatio || 1;
  function put() {
    const y = Math.round(((U.R - pond.level) * U.P + U.OY) * dpr()) / dpr(); if (y === at) return; at = y;
    far.style.transform = run.style.transform = back.style.transform = `translate3d(0,${y}px,0)`;
  }

  /* ------------------------------------------------------------------ the top of the water, when it's on its way somewhere */

  const swell = x => pond.mound * Math.exp(-(((x - U.C / 2) / pond.wide) ** 2)) + pond.slosh * (1 + Math.sin(x * .085 - U.clock * 5) * .6 + Math.sin(x * .033 + U.clock * 3.1) * .4);
  let flat = true;
  function drawCrest() {
    const c = crest.getContext('2d'), still = pond.mound < .15 && pond.slosh < .1; if (still && flat) return; flat = still;
    c.clearRect(0, 0, U.C, CREST); const d = crest2.getContext('2d'); d.clearRect(0, 0, U.C, CREST);
    if (still) return;
    const [a] = T.now.water;
    for (let x = 0; x < U.C; x++) { const h = Math.min(CREST, Math.round(swell(x))); if (h < 1) continue; c.fillStyle = a; c.fillRect(x, CREST - h, 1, h); c.fillStyle = PAL.T; c.fillRect(x, CREST - h, 1, 1); }
    d.drawImage(crest, 0, 0);
  }

  /* ------------------------------------------------------------------ what's on the water once it has settled */

  const RIPPLES = Array.from({ length: 90 }, (_, i) => ({ u: hash(i) ** 1.35, x: hash(i + 90), w: hash(i + 50), k: hash(i + 7) }));
  function drawWater(c) {
    const { C, R } = U, hz = horizon(), s = T.now, t = CALM ? 0 : U.clock, dry = U.writing().concat(T.names || []), many = Math.round(RIPPLES.length * Math.min(1, C / 330) * pond.calm);
    const clear = (x, y, w) => !dry.some(b => x + w > b[0] && x < b[2] && y >= b[1] && y <= b[3]);
    for (let i = 0; i < many; i++) {
      const r = RIPPLES[i], y = hz + 3 + Math.floor(r.u * (R - GROUND - hz - 6)), w = 3 + Math.floor(r.w * (3 + r.u * 20)), x = Math.floor((r.x * (C + 40) + t * (.5 + r.u * 1.6)) % (C + 40)) - 20;
      if (clear(x, y, w)) { c.fillStyle = r.k < .6 ? s.water[0] : s.water[2]; c.fillRect(x, y, w, 1); }
    }
    /* the moon, upside down, in pieces */
    const m = moon(), tall = (hz - m.y + m.r) * 1.15, beat = Math.floor(t * 2.2);
    for (let j = 1; j < tall * pond.calm; j++) {
      const dy = hz - j / 1.15 - m.y, half = Math.sqrt(Math.max(0, m.r ** 2 - dy ** 2)), near = j / tall; if (hash(j * 3 + Math.floor((beat + j) / 3)) < .16 + near * .55) continue;
      const a = half * (.5 + .5 * hash(j + beat % 5)), b = half * (.5 + .5 * hash(j + 40 + (beat + j) % 5)), x = Math.round(m.x - a), w = Math.round(a + b); if (w < 2) continue;
      if (clear(x, hz + j, w)) { c.fillStyle = near < .34 ? s.moon : near < .7 ? s.far : PAL.L; c.fillRect(x, hz + j, w, 1); }
    }
  }
  /* rings, going out from him */
  const rings = [];
  const ring = (y = seat() + 4, r = 14) => { if (!CALM) rings.push({ t: 0, y, r }); };
  function drawRings(c, dt) {
    for (let i = rings.length - 1; i >= 0; i--) {
      const g = rings[i]; g.t += dt / 1.5; if (g.t >= 1) { rings.splice(i, 1); continue; }
      const rx = g.r + 58 * ease.out(g.t), ry = rx * .17, x0 = U.C / 2; c.fillStyle = g.t < .35 ? PAL.T : PAL.L;
      for (let a = 0; a < 6.283; a += 1.1 / rx) { if (hash(Math.floor(a * 9) + i) < g.t * .85) continue; c.fillRect(Math.round(x0 + Math.cos(a) * rx), Math.round(g.y + Math.sin(a) * ry), 1, 1); }
    }
  }

  /* ------------------------------------------------------------------ every frame */

  const shade = (key, g, col) => { const k = key + col; if (!shades.has(k)) { const e = make('canvas'), c = e.getContext('2d'); e.width = g.width; e.height = g.height; c.drawImage(g, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, e.width, e.height); shades.set(k, e); } return shades.get(k); }, shades = new Map();
  function tick(dt) {
    if (which() !== inks) size();                                                       // it got dark while you were here
    if (pond.wet && !pond.moving) {
      pond.calm = Math.min(1, pond.calm + dt * 1.4);
      /* in the water he comes up to talk with feeling, and goes back down to his eyes */
      const up = U.tongue.on || gunn.gulp > 0 || U.voice.open || (gunn.mood && gunn.mood !== 'normal') ? DIP.mouth : DIP.eyes;
      pond.dip += (up - pond.dip) * Math.min(1, dt * 9);
    }
    haze.style.opacity = pond.calm; put(); drawCrest();
  }
  function behind(c) {
    const { C } = U, s = T.now, x = Math.round(C / 2), y = ground();
    if (pond.calm > 0) drawWater(c);
    c.fillStyle = s.water[2]; c.fillRect(0, y, C, GROUND + 1);
    if (!pond.wet || pond.drop > 0) {
      if (pond.out) { c.fillStyle = '#050a18'; c.fillRect(x - 6, y, 13, 3); c.fillRect(x - 5, y + 3, 11, 1); }
      else if (!pond.wet) c.drawImage(sprite('plug', PLUG), x - 6, y - PLUG.length + 4 - pond.tug);
    }
    if (pond.wet && pond.lift > .02) {
      const pad = sprite('padB', PAD_BIG), py = seat() + U.bob() + Math.round(pond.drop), w = Math.round(48 * pond.squeeze);
      if (pond.lift < .5) c.drawImage(shade('pad', pad, s.water[2]), x - 24, py + Math.round(6 * (1 - pond.lift * 2)));
      else if (w > 2) c.drawImage(pad, 0, 0, 48, 10, x - (w >> 1), py + Math.round((1 - pond.squeeze) * 7), w, 10);
    }
  }
  /* where the water crosses him, when he's in it. everything below this row is out of sight */
  const cutAt = () => pond.wet && (pond.swim || pond.lift < .5) ? seat() + 2 : null;
  function front(c, dt) {
    drawRings(c, dt);
    if (cutAt() === null || gunn.hide) return;
    const y = seat() + 2, x = Math.round(U.C / 2), w = pond.dip > 38 ? 15 : 14, k = Math.floor(U.clock * 3) % 2;
    if (pond.dip < 26) return;
    c.fillStyle = PAL.T; c.fillRect(x - w - 3 - k, y, 5, 1); c.fillRect(x + w - 1 + k, y, 5, 1); c.fillStyle = PAL.L; c.fillRect(x - w - 7 + k, y + 1, 8, 1); c.fillRect(x + w - k, y + 1, 8, 1);
  }

  /* ------------------------------------------------------------------ pulling the plug */

  /* the first time takes about seven seconds. after that he's quicker about it.
     look(-1) and look(1) are called when he looks to his left and to his right, so that things can come up where he's looking */
  async function fill(look = () => {}) {
    const p = pond, quick = p.times++ > 0; if (p.wet || p.moving) return;
    if (CALM) { Object.assign(p, { wet: true, out: true, swim: false, lift: 1, drop: 0, squeeze: 1, level: full(), calm: 1, dip: DIP.eyes }); sit(); look(-1); look(1); return; }
    p.moving = true;
    const far = Math.abs(gunn.x - middle()), n = Math.max(1, Math.round(far / (U.small() ? 30 : 56)));
    await hopTo(gunn, () => [middle(), stand()], n, quick ? .3 + n * .16 : .35 + n * .27, 20); snd.thud();
    if (!quick) {
      gunn.set = { arms: 'hold', look: [0, 2] }; await wait(.2);
      gunn.set = { arms: 'hold', eyes: 'tight', mouth: 'grit', sq: -1, blush: 2 };                      // the first one doesn't work
      await tween(.42, (k, u) => { p.tug = u < 1 ? 1 : 0; gunn.set.dx = Math.floor(u * 8) % 2; }); snd.no();
      gunn.set = { arms: 'rest', lid: 4, mouth: 'flat', look: [0, 0] }; await wait(.42);                // you didn't see that
    }
    gunn.set = { arms: 'hold', look: [0, 2], mouth: 'grit', sq: 2 }; await wait(quick ? .1 : .18);
    p.out = true; gunn.plug = true; snd.pop(); burst(U.C / 2, ground() - 3, 12, ['V', 'T', 'k'], 40);
    gunn.set = { arms: 'up', eyes: 'happy', mouth: 'grin', sq: -2, dy: -2, blush: 2 };
    wait(.14).then(() => { if (gunn.set) gunn.set = { arms: 'up', eyes: 'happy', mouth: 'grin', blush: 2 }; });

    /* it comes up in a low hump and goes out to both sides, and then the whole of it starts to climb */
    near.hidden = false; near.style.opacity = .76; snd.water(quick ? 1.8 : 3.2);
    const spread = quick ? .45 : .8, secs = quick ? 1.3 : 2.5, top = GROUND + 26;
    tween(spread, k => { p.mound = 10 * Math.sin(Math.PI * (.1 + .72 * k)); p.wide = lerp(3, U.C * .62, k); }, ease.out).then(() => { const m = p.mound; tween(secs * .4, k => { p.mound = m * (1 - k); }); });
    await wait(spread * .68);
    tween(.5, k => { p.slosh = 1.5 * k; }).then(() => tween(secs - .3, k => { p.slosh = 1.5 * (1 - k); }));
    let gone = false; const deep = Math.min(62, (full() - GROUND) * .66);                 // how much water it takes to hide him. in a short window there isn't much
    const rise = tween(secs, (_, u) => {
      const v = u ** 1.35; p.level = lerp(GROUND, full(), v * v * (3 - 2 * v));
      if (gone) return;
      const h = p.level + swell(U.C / 2) - GROUND;                                       // how much of him is under
      gunn.set = h < 7 ? { arms: 'up', look: [0, 2], mouth: 'smile' } : h < 13 ? { arms: 'up', lid: 3, mouth: 'flat', look: [0, 0] } : h < 22 ? { arms: 'up', lid: 3, mouth: 'tiny', puff: 2, blush: 2, look: [0, 0] } : h < 27 ? { arms: 'up', eyes: 'flat', mouth: 'tiny', puff: 2, blush: 2 } : { arms: 'up', lid: 2, mouth: 'tiny', puff: 2, blush: 2, look: [0, 0] };
      near.style.opacity = lerp(.76, 1, clamp((h - 32) / (deep - 34), 0, 1));
      if (h > 20 && Math.random() < .3) puff('bubbles', U.C / 2 + U.rand(-8, 8), ground() - 16, { vx: 0, vy: -34, life: 2, top: () => U.R - p.level + 2 });
      if (h > deep || p.wet) { gone = true; if (p.wet) return; gunn.hide = true; gunn.plug = false; }
    }, t => t);
    await wait(secs * (quick ? .84 : .72));

    /* a flower comes up in the middle. he's under it */
    p.wet = true; p.swim = true; p.lift = 0; p.dip = 6; near.hidden = true; gunn.hide = false; gunn.plug = false; U.puffs.length = 0; sit();
    gunn.set = { lid: 4, under: 1, mouth: 'flat', look: [0, 0], blush: 0 }; ring();
    await tween(quick ? .3 : .5, k => { p.dip = lerp(6, 22, k); }, ease.out); if (!quick) await wait(.24);
    await tween(quick ? .2 : .34, k => { p.dip = lerp(22, DIP.eyes, k); }, ease.out); ring();
    if (!quick) {
      const eyes = o => { gunn.set = Object.assign({ under: 1, mouth: 'flat' }, o); };
      await wait(.18); eyes({ lid: 3, look: [-3, 0] }); await wait(.1); look(-1); await wait(.34); eyes({ lid: 3, look: [3, 0] }); await wait(.1); look(1); await wait(.34); eyes({ eyes: 'flat' }); await wait(.12); eyes({ lid: 2, look: [0, 0] }); await wait(.12);
    } else { look(-1); look(1); }
    /* and then the lily pad, under him */
    await rise; p.level = full(); p.slosh = 0; ring(seat() + 4, 24); snd.splash();
    const calm = tween(.9, k => { p.calm = Math.max(p.calm, k); });
    await tween(quick ? .3 : .46, k => { p.lift = k; }, ease.back);
    p.lift = 1; p.swim = false; p.dip = DIP.eyes; gunn.set = { sq: -1, eyes: 'happy', mouth: 'smile', arms: 'rest' }; burst(U.C / 2, seat(), 16, ['T', 'L', 'T'], 24, { low: 20, high: 50 });
    wait(.16).then(() => { gunn.set = null; }); p.moving = false; return calm.then(() => {});
  }
  /* on his way out of the water and onto the pad he's somewhere between the two */
  const spot = U.spot;
  U.spot = () => { if (!pond.wet || pond.lift >= 1 || pond.drop) return spot(); const a = U.inWater(), b = U.onPad(); return [a[0], Math.round(lerp(a[1], b[1], pond.lift))]; };

  /* off the pad and into the water up to his eyes, to leave room for a puzzle. or back up. the pad goes down with him */
  async function dive(yes) {
    const p = pond; if (!p.wet || p.swim === yes || p.moving) return;
    const low = sink(), done = () => { tones(); U.fitPage(); };
    if (CALM) { p.swim = yes; p.lift = yes ? 0 : 1; p.low = yes ? low : 0; return done(); }
    snd.splash(); ring();
    if (yes) { gunn.set = { sq: 1, eyes: 'flat', puff: 2 }; await tween(.36, k => { p.lift = 1 - k; p.low = low * k; }, ease.in); p.swim = true; p.lift = 0; gunn.set = null; ring(); } else {
      const from = p.low; p.swim = false; tween(.3, k => { p.low = from * (1 - k); }); await tween(.4, k => { p.lift = k; }, ease.back); p.lift = 1; p.low = 0; burst(U.C / 2, seat(), 10, ['T', 'L', 'T'], 20, { low: 16, high: 40 });
    }
    done();
  }

  /* ------------------------------------------------------------------ putting it back */

  async function drain() {
    const p = pond; if (!p.wet || p.moving) return;
    if (CALM) { Object.assign(p, { wet: false, out: false, swim: false, level: GROUND, calm: 0, low: 0 }); return; }
    p.moving = true; p.swim = false; p.lift = 1; p.low = 0; T.names = null; snd.gurgle(1.7);
    tween(.3, k => { p.calm = 1 - k; }); tween(.4, k => { p.slosh = 1.4 * k; });
    const from = p.level, secs = 1.45, low = ground() - 7;                                // the pad comes to rest on the floor, over the hole
    gunn.set = { look: [0, 2], mouth: 'flat' };
    await tween(secs, k => { p.level = lerp(from, GROUND + 3, k); p.drop = clamp(U.R - p.level - 5 - seat(), 0, low - seat()); }, t => t * t * (1.9 - .9 * t));
    const s = p.slosh; tween(.3, k => { p.slosh = s * (1 - k); p.level = GROUND + 3 * (1 - k); });
    p.mound = 3; tween(.42, k => { p.wide = lerp(U.C * .6, 3, k); p.mound = 3 + 2 * Math.sin(k * Math.PI); }, ease.in).then(() => { p.mound = 0; });
    await wait(.16); const d = p.drop; gunn.set = { arms: 'up', pup: 'dot', mouth: 'o' };                 // the pad goes down the hole
    await tween(.3, k => { p.squeeze = 1 - k; p.drop = lerp(d, stand() - seat() - 3 + GUNN_H, k); }, ease.in); snd.pop();
    Object.assign(p, { wet: false, drop: 0, squeeze: 1, calm: 0 }); gunn.x = middle(); gunn.y = stand();
    gunn.plug = true; gunn.set = { arms: 'up', sq: -1, mouth: 'flat', look: [0, 2], lid: 3 }; await wait(.2);
    gunn.plug = false; p.out = false; gunn.set = { arms: 'hold', sq: 3, mouth: 'grit', look: [0, 2] }; snd.thud(); await wait(.2);
    gunn.set = null; p.moving = false;
  }

  /* ------------------------------------------------------------------ a tall picture of the sky and the water, for things that scroll. line: the row the water starts at. beds: where it gets darker */
  function scroll(cv, h, line, beds) {
    const { C, P } = U, s = T.now, [a, b, d] = s.water, steps = beds.length, deep = i => mixed(b, d, (i + 1) / steps);
    const bank = pack(s.bank), light = lit(s), pale = pack(s.far), warm = Math.min(46, line * .3);
    const above = ladder([[0, s.high], [Math.min(90, line * .2), s.high], [Math.min(180, line * .5), s.low]]);
    const below = ladder([[line, a], [line + 26, b]].concat(...beds.map((y, i) => [[y - 7, i ? deep(i - 1) : b], [y + 7, deep(i)]])));
    const m = { x: Math.round(C * (U.small() ? .5 : .82)), y: line - 4, r: Math.round(Math.min(26, C * .13)) }, face = pack(s.moon);
    print(cv, C, h, (x, y) => {
      if (y >= line) return y < line + 12 && grain(x, y, .95 * (1 - (y - line + .5) / 12) ** 1.4) ? pale : below(x, y);
      if (line - y <= hill(x)) return bank;
      if ((x - m.x) ** 2 + (y - m.y) ** 2 <= (m.r + .3) ** 2) return face;
      return (line - y < warm && light(x, y, 1 - (line - y) / warm)) || above(x, y);
    });
    cv.style.left = U.OX + 'px';
    const c = cv.getContext('2d'); for (let i = 0; i < C / 5; i++) { const u = hash(i) ** 2, y = line + 2 + Math.floor(u * 15), w = 3 + Math.floor(hash(i + 50) * 16); c.fillStyle = hash(i + 7) < .6 ? PAL.L : b; c.fillRect(Math.floor(hash(i + 90) * (C + 20)) - 10, y, w, 1); }
  }
  return Object.assign(T, { SKIES, PAPER, INK, size, tick, behind, front, cutAt, fill, drain, dive, ring, horizon, moon, full, grain, hash, print, ladder, pack, mixed, scroll, which });
})();
