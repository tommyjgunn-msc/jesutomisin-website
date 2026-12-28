/* The place. A sky that keeps the same time as you, some grass, and a pond that's empty until gunn pulls the plug. The weather is in weather.js.
   It's printed. Where two colours meet, one breaks up into the other in very small dots, the way a woodblock printer wipes one ink out into another.
   The grass is in the same big pixels as gunn, because he's standing on it. Everything further away is in much smaller ones.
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
  const { $, make, clamp, lerp, TAU, CALM, Q, snd, gunn, wait, tween, ease, burst, puff, hopTo, pond, GROUND, ground, seat, stand, middle, sit, DIP, Y, cellX } = U;

  /* ------------------------------------------------------------------ the inks. there's one blue in it, and one red
     high, low: the sky. glow: what's coming up from behind the far bank, and how much of it. ink, link: what you can read on that sky.
     water: the top of it, the middle, the bottom. far: where it meets the bank. grass: the blades, the ground, and the bits in the ground */

  const INK = '#101d3a';
  const SKIES = {
    dawn: { high: '#9ab7c8', low: '#e5dcc8', glow: '#cf5439', much: .42, bank: '#3f6a94', ink: INK, link: '#173f86', water: ['#34679a', '#1b4a80', '#0e2347'], far: '#c5d3d5', grass: ['#6d957c', '#4f7c69', '#426c5e'] },
    day: { high: '#82abc6', low: '#dce1d7', glow: '#f3ecdc', much: .55, bank: '#38688f', ink: INK, link: '#133674', water: ['#2f6397', '#1b4a80', '#0e2347'], far: '#c9d8da', grass: ['#679270', '#4a785f', '#3d6853'] },
    dusk: { high: '#7f9cb9', low: '#ddd0b8', glow: '#c8432b', much: 1, bank: '#1b3660', ink: INK, link: '#132c62', water: ['#285788', '#173f70', '#0b1b3a'], far: '#cf6a4b', grass: ['#557b62', '#3a6055', '#30524b'] },
    night: { high: '#10264f', low: '#21477a', glow: '#5580ae', much: .6, bank: '#0a1836', ink: '#f3ecdc', link: '#f3ecdc', water: ['#23507f', '#133058', '#070f24'], far: '#6d93b9', grass: ['#2f5a5c', '#1f434c', '#193842'] },
  };
  const hour = () => { const q = parseFloat(Q.get('hour')), d = new Date(); return q >= 0 && q < 24 ? q : d.getHours() + d.getMinutes() / 60; };
  /* it goes by when the sun comes up and goes down where they are, if weather.js could find that out */
  const which = (h = hour()) => { const { rise, set } = U.weather.sun, from = { dawn: rise - .75, day: rise + .75, dusk: set - 1, night: set + .75 }; return Object.keys(from).filter(k => from[k] <= h).pop() || 'night'; };
  const T = { now: SKIES.day, name: '', names: null };

  /* ------------------------------------------------------------------ printing */

  const DOT = 2, GRAIN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];          // how big a dot is, in px, and which ones change first
  const hash = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const mixed = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
  /* a list of inks, from one end of something to the other. f(t) gives a colour, or a colour and how solid it is */
  const inks = (n, f) => Array.from({ length: n + 1 }, (_, i) => { const [c, solid] = [].concat(f(i / n), 1), v = parseInt(c.slice(1), 16); return (Math.round(clamp(solid, 0, 1) * 255) << 24 | (v & 255) << 16 | (v >> 8 & 255) << 8 | v >> 16) >>> 0; });
  /* prints a strip of it, h px tall, right across c, starting at top. at(y) says how far down the list it is, from 0 to 1, y px down the strip.
     it's the same all the way across, so it's only worked out once, four dots wide */
  function strip(c, top, h, list, at) {
    const rows = Math.max(1, Math.ceil(h / DOT)), cv = make('canvas'), t = cv.getContext('2d'), im = t.createImageData(4, rows), d = new Uint32Array(im.data.buffer), last = list.length - 1; cv.width = 4; cv.height = rows;
    for (let y = 0; y < rows; y++) { const v = clamp(at((y + .5) * DOT), 0, 1) * last, i = Math.min(last - 1, Math.floor(v)); for (let x = 0; x < 4; x++) d[y * 4 + x] = (v - i) * 16 > GRAIN[(y & 3) * 4 + x] + .5 ? list[i + 1] : list[i]; }
    t.putImageData(im, 0, 0); c.save(); c.translate(0, Math.round(top / DOT)); c.fillStyle = c.createPattern(cv, 'repeat'); c.fillRect(0, 0, c.canvas.width, rows); c.restore();
  }
  function sheet(cv, w, h) { cv.width = Math.ceil(w / DOT); cv.height = Math.ceil(h / DOT); Object.assign(cv.style, { width: cv.width * DOT + 'px', height: cv.height * DOT + 'px' }); return cv.getContext('2d'); }
  const print = (cv, w, h, list, at) => strip(sheet(cv, w, h), 0, h, list, at);
  /* and for what isn't dots: as sharp as the screen is */
  const sharp = () => Math.min(2, window.devicePixelRatio || 1);
  function clean(cv, w, h) { const k = sharp(), c = cv.getContext('2d'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k); Object.assign(cv.style, { width: w + 'px', height: h + 'px' }); c.setTransform(k, 0, 0, k, 0, 0); return c; }

  /* the light behind the bank, over whatever sky is there. it comes in slowly, and then it changes colour */
  const light = s => inks(15, u => [mixed(s.low, s.glow, Math.max(.34, u)), u * 3]);
  const over = (s, base, u) => mixed(base, mixed(s.low, s.glow, Math.max(.34, u)), Math.min(1, u * 3));
  /* the water. it gets darker quickly, then it waits, and then it goes all the way down to the floor. t: 0 is the top of it, 1 is the bottom */
  const water = t => { const [a, b, c] = T.now.water; return t < .5 ? mixed(a, b, t * 2) : mixed(b, c, t * 2 - 1); };
  const deep = d => { const all = full() * U.P, wait = all * .34, end = all - (GROUND + 2) * U.P; return d < all * .2 ? d / all * 2.5 : .5 + .5 * clamp((d - wait) / (end - wait), 0, 1); };
  /* where it meets the bank there's a pale edge */
  const PALE = 40, pale = s => inks(7, u => [s.far, u * .8]), thinner = d => clamp(1 - d / PALE, 0, 1) ** 1.7;
  /* the far bank */
  const hill = x => 5 + Math.sin(x / 61 + 1.1) * 3 + Math.sin(x / 23 + 4) * 1.2, HILL = 11;
  function drawBank(cv, line = 0) {
    const { W, P } = U, h = HILL * P, c = sheet(cv, W, h), tall = cv.height; c.fillStyle = T.now.bank;
    for (let x = 0; x < cv.width; x++) { const up = Math.round(hill(cellX(x * DOT)) * P / DOT); c.fillRect(x, tall - up, 1, up); }
    cv.style.top = line - tall * DOT + 'px';
  }
  /* the grass, for when there's no water. it keeps away from the plug */
  const BLADES = 4, TUFTS = [[2, 1, 3], [1, 3, 2, 1], [1, 2], [2, 4, 1, 2], [1, 1, 2]];
  function drawGrass() {
    const { C, P } = U, [blade, soil, bit] = T.now.grass, snow = U.weather.snowy, c = bed.getContext('2d'); bed.width = C; bed.height = BLADES + GROUND + 1; Object.assign(bed.style, { width: C * P + 'px', height: bed.height * P + 'px', left: U.OX + 'px', top: Y(ground()) - BLADES * P + 'px' });
    c.fillStyle = soil; c.fillRect(0, BLADES, C, GROUND + 1); c.fillStyle = bit; for (let i = 0; i < C / 7; i++) c.fillRect(Math.floor(hash(i + 400) * C), BLADES + 2 + Math.floor(hash(i + 500) * (GROUND - 1)), 1 + Math.round(hash(i + 600) * 2), 1);
    c.fillStyle = blade; c.fillRect(0, BLADES, C, 1);
    for (let x = 3 + Math.floor(hash(300) * 6), i = 0; x < C; x += 6 + Math.floor(hash(i + 310) * 17), i++) if (Math.abs(x - C / 2) > 15) TUFTS[Math.floor(hash(i + 340) * TUFTS.length)].forEach((h, k) => c.fillRect(x + k, BLADES - h, 1, h + (k % 2)));
    if (snow) { c.fillStyle = snow; for (let x = 0; x < C; x++) { const h = 1 + (Math.sin(x / 9 + 2) + Math.sin(x / 3.7) > .5 ? 1 : 0); c.fillRect(x, BLADES + 1 - h, 1, h + 1); } }
  }

  /* ------------------------------------------------------------------ the layers, from the back: the sky, the light, then the bank and the water, then what's on the water. everything but the sky moves with the water.
     the clouds go in after the light, and the rain goes in last (weather.js). then gunn, and then the water that's in front of him while it's on its way up */

  const far = $('#far'), near = $('#near'), back = make('div', 'run'), run = make('div', 'run'), run2 = make('div', 'run');
  const air = make('canvas'), glow = make('canvas'), bank = make('canvas'), bed = make('canvas'), haze = make('canvas'), skin = make('canvas', 'clean'), lakes = [make('canvas'), make('canvas')], crests = [make('canvas', 'clean'), make('canvas', 'clean')];
  back.append(glow); run.append(bank, crests[0], lakes[0], haze); far.append(air, back, run, bed, skin); run2.append(crests[1], lakes[1]); near.append(run2);
  const CREST = 28;                                                                      // how tall a wave can be

  /* how far down the page the water stops, when it's full. a small window needs more water than sky, because there's writing on the water */
  const horizon = () => Math.round(U.R * (U.small() ? lerp(.26, .34, clamp((U.H - 540) / 200, 0, 1)) : lerp(.36, .417, clamp((U.H - 480) / 300, 0, 1))));
  const full = () => U.R - horizon();

  const outside = () => which() + ', ' + U.weather.kind;
  function size(soft) {
    T.name = outside(); const s = T.now = U.weather.tint(which()), { W, H, P } = U, root = document.documentElement, depth = full() * P, up = clamp(H * .26, 110, 260);
    Object.entries({ 'sky-high': s.high, 'on-sky': s.ink, 'sky-link': s.link }).forEach(([k, v]) => root.style.setProperty('--' + k, v));
    const theme = $('meta[name=theme-color]'); if (theme) theme.content = s.high;

    print(air, W, H, inks(10, t => mixed(s.high, s.low, t)), y => (y / H - .14) / .48);
    print(glow, W, up, light(s), y => (y / up) ** 1.5 * s.much); glow.style.top = -glow.height * DOT + 'px';
    drawBank(bank); drawGrass(); lakes.forEach(l => print(l, W, depth + 2 * P, inks(14, water), deep)); print(haze, W, PALE, pale(s), thinner);
    crests.forEach(cv => { clean(cv, W, CREST * P); cv.style.top = 1 - CREST * P + 'px'; });
    clean(skin, W, depth); skin.style.top = Y(horizon()) + 'px'; marks = [];
    near.style.height = Y(ground()) + 'px';
    pond.low = pond.wet && pond.swim ? sink() : 0; tones();
    if (pond.wet && !pond.moving) pond.level = full();
    at = null; put(); U.weather.size(soft === true);
  }
  /* when it gets dark while you're here, or starts to rain, the old picture fades out over the new one */
  function change() {
    const soft = !CALM && !document.hidden; if (soft) [air, glow, bank, bed, lakes[0]].forEach(cv => { const old = cv.cloneNode(); old.getContext('2d').drawImage(cv, 0, 0); cv.after(old); old.animate([{ opacity: getComputedStyle(cv).opacity }, { opacity: 0 }], { duration: 1200, fill: 'forwards' }).onfinish = () => old.remove(); });
    size(soft);
  }

  /* how much lower he goes for a puzzle, in rows */
  const sink = () => U.H >= 700 ? 0 : U.small() ? U.talk() - Math.max(U.H < 520 ? 10 : 14, Math.round(55 - (700 - U.H) * .28)) : clamp(Math.round((700 - U.H) / U.P / 2), 0, 14);
  /* the colour of the water at the bottom of a sheet of paper, and the paper turning into it. and the colour of it where he talks */
  const WET = 40;
  function tones() {
    const root = document.documentElement.style, under = water(deep((U.brim() - horizon()) * U.P)), edge = make('canvas'); edge.width = 4; edge.height = WET / DOT;
    strip(edge.getContext('2d'), 0, WET, inks(6, t => [under, t]), y => y / WET); root.setProperty('--under', under); root.setProperty('--words', water(deep((seat() + 14 - horizon()) * U.P))); root.setProperty('--wet-edge', `url(${edge.toDataURL()})`);
  }

  /* the water goes wherever its level says, and the light goes with it. the grass is gone once it's deep enough. the far bank comes up from behind the water when there's enough of it to have a far side */
  let at = null; const dpr = () => window.devicePixelRatio || 1;
  function put() {
    const y = Math.round(Y(U.R - pond.level) * dpr()) / dpr(); if (y === at) return; at = y;
    back.style.transform = run.style.transform = run2.style.transform = `translate3d(0,${y}px,0)`;
    const deep = pond.level - GROUND, up = ease.soft(clamp(deep / (full() - GROUND) * 1.6 - .6, 0, 1)); bed.style.opacity = 1 - clamp(deep / 20, 0, 1); bank.style.transform = `translateY(${Math.round((1 - up) * HILL * U.P)}px)`;
  }

  /* ------------------------------------------------------------------ the top of the water, when it's on its way somewhere */

  const swell = x => pond.mound * Math.exp(-(((x - U.C / 2) / pond.wide) ** 2)) + pond.slosh * (1 + Math.sin(x * .085 - U.clock * 5) * .6 + Math.sin(x * .033 + U.clock * 3.1) * .4);
  let flat = true;
  function drawCrest() {
    const still = pond.mound < .08 && pond.slosh < .03; if (still && flat) return; flat = still;
    const { W, P } = U, tall = CREST * P, [c, d] = crests.map(cv => { const g = cv.getContext('2d'); g.clearRect(0, 0, W + 1, tall + 1); return g; }); if (still) return;
    const body = new Path2D(), edge = new Path2D(); let on = false; body.moveTo(-8, tall + 2);
    for (let x = -8; x <= W + 8; x += 4) { const h = Math.min(CREST - 1, swell(cellX(x))) * P, y = tall - h; body.lineTo(x, y); if (h > 1.5) { on ? edge.lineTo(x, y) : edge.moveTo(x, y); on = true; } else on = false; }
    body.lineTo(W + 8, tall + 2); body.closePath(); [c, d].forEach(g => { g.fillStyle = T.now.water[0]; g.fill(body); g.strokeStyle = PAL.T; g.lineWidth = 2; g.stroke(edge); });
  }

  /* ------------------------------------------------------------------ what's on the water once it has settled: a few short lines of light, and rings going out from him */

  /* each line comes up slowly, drifts a little, and goes. then there's one somewhere else. they keep away from anything there is to read */
  const glints = Array.from({ length: 56 }, (_, i) => ({ n: i, t: hash(i + 5), a: 0 }));
  const rings = []; let marks = [];                                                      // marks: everywhere something was drawn last time, so that it can be wiped off
  const ring = (y = seat() + 4, r = 14) => { if (!CALM) rings.push({ t: 0, y, r }); };
  function drawSkin(dt) {
    const { W, C, R, P } = U, c = skin.getContext('2d'), hz = horizon(), s = T.now, rows = R - GROUND - hz - 8, dry = U.writing().concat(T.names || []), many = Math.round(glints.length * clamp(C / 330, .36, 1)), mid = W / 2;
    marks.forEach(m => c.clearRect(...m)); marks = [];
    c.lineCap = 'round';
    if (pond.calm > 0) for (let i = 0; i < many; i++) {
      const g = glints[i]; if (!CALM && (g.t += dt / (8 + hash(i) * 6)) >= 1) { g.t = 0; g.n += glints.length; g.a = 0; }
      const u = hash(g.n) ** 1.35, w = 3 + hash(g.n + 50) * (3 + u * 18), y = hz + 5 + u * rows, x = hash(g.n + 90) * (C + 10) - 10 + (g.t - .5) * (3 + u * 9), hit = dry.some(b => x + w > b[0] - 1 && x < b[2] + 1 && y > b[1] - 1 && y < b[3] + 1);
      g.a += ((hit ? 0 : CALM ? .7 : Math.sin(g.t * Math.PI)) - g.a) * Math.min(1, CALM ? 1 : dt * 5); const a = g.a * pond.calm; if (a < .02) continue;
      const px = x * P, py = (y - hz) * P, dim = hash(g.n + 7) > .78; c.globalAlpha = dim ? a * .6 : a; c.strokeStyle = s.water[dim ? 2 : 0]; c.lineWidth = 2 + u; c.beginPath(); c.moveTo(px, py); c.lineTo(px + w * P, py); c.stroke(); marks.push([px - 4, py - 4, w * P + 8, 8]);
    }
    const inIt = cutAt() !== null && !gunn.hide && pond.dip >= 26, oval = (y, r, a, thick) => { const cy = (y - hz) * P, rx = r * P, ry = rx * .17; c.globalAlpha = a; c.lineWidth = thick; c.beginPath(); c.ellipse(mid, cy, rx, ry, 0, 0, TAU); c.stroke(); marks.push([mid - rx - 3, cy - ry - 3, rx * 2 + 6, ry * 2 + 6]); };
    c.strokeStyle = PAL.T;
    for (let i = rings.length - 1; i >= 0; i--) { const g = rings[i]; g.t += dt / 1.8; if (g.t >= 1) { rings.splice(i, 1); continue; } oval(g.y, g.r + 58 * ease.out(g.t), .6 * (1 - g.t) ** 1.4, 1 + 1.4 * (1 - g.t)); }
    if (inIt) oval(seat() + 2, (pond.dip > 38 ? 17 : 16) + (CALM ? 0 : Math.sin(U.clock * 1.7) * .5), .5, 2);
    c.globalAlpha = 1;
  }

  /* ------------------------------------------------------------------ every frame */

  const shade = (key, g, col) => { const k = key + col; if (!shades.has(k)) { const e = make('canvas'), c = e.getContext('2d'); e.width = g.width; e.height = g.height; c.drawImage(g, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, e.width, e.height); shades.set(k, e); } return shades.get(k); }, shades = new Map();
  function tick(dt) {
    if (outside() !== T.name) change();                                             // it got dark while you were here, or it started to rain
    if (pond.wet && !pond.moving) {
      pond.calm = Math.min(1, pond.calm + dt * 1.4);
      /* in the water he comes up to talk with feeling, and goes back down to his eyes */
      const up = U.tongue.on || gunn.gulp > 0 || U.voice.open || (gunn.mood && gunn.mood !== 'normal') ? DIP.mouth : DIP.eyes;
      pond.dip += (up - pond.dip) * Math.min(1, dt * 9);
    }
    haze.style.opacity = pond.calm; put(); drawCrest(); drawSkin(dt); U.weather.tick(dt / U.rush);
  }
  function behind(c) {
    const { C } = U, s = T.now, x = Math.round(C / 2), y = ground(), above = PLUG.length - SUNK;
    if (!pond.wet || pond.drop > 0) {
      if (pond.out) { c.fillStyle = '#050a18'; c.fillRect(x - 5, y, 11, 3); c.fillRect(x - 4, y + 3, 9, 1); }
      else if (!pond.wet) { const g = sprite('plug', PLUG), h = above + pond.tug; c.drawImage(g, 0, 0, g.width, h, x - 8, y - h, g.width, h); }      // the narrow end of it is down the hole
    }
    if (pond.wet && pond.lift > .02) {
      const pad = sprite('padB', PAD_BIG), py = seat() + U.bob() + Math.round(pond.drop), w = Math.round(48 * pond.squeeze);
      if (pond.lift < .5) c.drawImage(shade('pad', pad, s.water[2]), x - 24, py + Math.round(6 * (1 - pond.lift * 2)));
      else if (w > 2) c.drawImage(pad, 0, 0, 48, 10, x - (w >> 1), py + Math.round((1 - pond.squeeze) * 7), w, 10);
    }
  }
  /* where the water crosses him, when he's in it. everything below this row is out of sight */
  const cutAt = () => pond.wet && (pond.swim || pond.lift < .5) ? seat() + 2 : null;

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
    near.hidden = false; near.style.opacity = .76;
    const spread = quick ? .45 : .8, secs = quick ? 1.3 : 2.5, hush = snd.water(spread * .68 + secs);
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
    await rise; p.level = full(); p.slosh = 0; ring(seat() + 4, 24); hush(1); snd.splash();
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
    p.moving = true; p.swim = false; p.lift = 1; p.low = 0; T.names = null; snd.gurgle();
    tween(.3, k => { p.calm = 1 - k; }); tween(.4, k => { p.slosh = 1.4 * k; });
    const from = p.level, secs = 1.45, low = ground() - 7;                                // the pad comes to rest on the floor, over the hole
    gunn.set = { look: [0, 2], mouth: 'flat' };
    await tween(secs, k => { p.level = lerp(from, GROUND + 3, k); p.drop = clamp(U.R - p.level - 5 - seat(), 0, low - seat()); }, t => t * t * (1.9 - .9 * t));
    const s = p.slosh; tween(.3, k => { p.slosh = s * (1 - k); p.level = GROUND + 3 * (1 - k); });
    p.mound = 3; tween(.42, k => { p.wide = lerp(U.C * .6, 3, k); p.mound = 3 + 2 * Math.sin(k * Math.PI); }, ease.in).then(() => { p.mound = 0; });
    await wait(.16); const d = p.drop; gunn.set = { arms: 'up', pup: 'dot', mouth: 'o' };                 // the pad goes down the hole
    await tween(.3, k => { p.squeeze = 1 - k; p.drop = lerp(d, stand() - seat() - 3 + GUNN_H, k); }, ease.in); snd.pop(.3);
    Object.assign(p, { wet: false, drop: 0, squeeze: 1, calm: 0 }); gunn.x = middle(); gunn.y = stand();
    gunn.plug = true; gunn.set = { arms: 'up', sq: -1, mouth: 'flat', look: [0, 2], lid: 3 }; await wait(.2);
    gunn.plug = false; p.out = false; gunn.set = { arms: 'hold', sq: 3, mouth: 'grit', look: [0, 2] }; snd.thud(); await wait(.2);
    gunn.set = null; p.moving = false;
  }

  /* ------------------------------------------------------------------ the same picture for the shop, which is taller than the window. line: where the water starts, in px. tall: all of it. beds: where it gets darker.
     gives back a function that knows the colour at any height */
  function scroll(cv, shore, line, tall, beds) {
    const { W, P } = U, s = T.now, a = Math.min(90 * P, line * .2), b = Math.min(180 * P, line * .5), up = Math.min(52 * P, line * .34), n = beds.length || 1, c = sheet(cv, W, tall);
    const high = y => (y - a) / (b - a), warm = y => clamp(1 - (line - y) / up, 0, 1) ** 1.5 * Math.min(.7, s.much), low = d => Math.min(.5, d / P / 52) + beds.reduce((t, y) => t + clamp((d + line - y) / P / 14 + .5, 0, 1), 0) / n / 2;
    strip(c, 0, line, inks(10, t => mixed(s.high, s.low, t)), high); strip(c, line - up, up, light(s), y => warm(line - up + y)); strip(c, line, tall - line, inks(14, water), low); strip(c, line, PALE, pale(s), thinner); drawBank(shore, line);
    return y => y < line ? over(s, mixed(s.high, s.low, clamp(high(y), 0, 1)), warm(y)) : mixed(water(low(y - line)), s.far, thinner(y - line) * .8);
  }
  return Object.assign(T, { SKIES, INK, DOT, GRAIN, hash, inks, strip, sheet, far, air, back, size, tick, behind, cutAt, fill, drain, dive, ring, horizon, full, mixed, scroll, which, sharp });
})();
