/* The weather. It's whatever the visitor says it is: gunn asks them when he has said hello (frog.js). Until then the sky is clear. It always goes by their own clock.
   Nothing here knows where anybody is. If they've no idea what it's like, gunn can check, but only if they tell him to. Then api/sky.js finds out, once. It never says where they are, only what it's like there.
   All of it is printed in the same small dots as the sky, and none of it is much lighter or darker than what's behind it, because there are words in front of it.
   ?weather=rain pretends, and then he doesn't ask. It can be clear, hot, some (a few clouds), cloud, fog, drizzle, rain, storm or snow. */
U.weather = (() => {
  'use strict';
  const { make, clamp, lerp, CALM, Q, pond, place } = U, { DOT, GRAIN, SKIES, sheet, strip, inks, mixed, hash, far, air, back } = place;

  /* ------------------------------------------------------------------ what each kind does to the sky. there's never a sun in it
     sky: the colours at the top and near the bottom, for each time of day, and sometimes the colour of the light under them. much: how much is left of that light.
     mist: how far the bank and the grass fade into it. dull: how much colour the water loses. dry: how yellow the grass is. clouds, stars, banks (of fog): how many. fall: what falls, and many: how much of it */

  const GREY = { dawn: ['#a7b1b8', '#d3d1ca'], day: ['#9db0bc', '#d5dad6'], dusk: ['#949dac', '#cbc0b4'], night: ['#15223f', '#283a5b'] };
  const WET = { dawn: ['#909ea9', '#bcc0bf'], day: ['#8a9eac', '#bcc7c9'], dusk: ['#8591a1', '#b3aeaa'], night: ['#101b33', '#1f304a'] };
  const DARK = { dawn: ['#43566a', '#4f6476'], day: ['#3f5469', '#4d6376'], dusk: ['#3a495f', '#535869'], night: ['#0c1527', '#18263d'] };
  const WHITE = { dawn: ['#9fafbb', '#cfd6d9'], day: ['#94a9b9', '#c8d3d9'], dusk: ['#8f9cae', '#c3c2c6'], night: ['#16243f', '#2c4160'] };
  const HOT = { dawn: ['#9db8c4', '#f3dcae', '#e2733a'], day: ['#8bb2c6', '#f7e1ad', '#f2cf86'], dusk: ['#8a9cb4', '#efc58a', '#cf4426'], night: ['#162448', '#4a3a58', '#9a5f5c'] };
  const MIST = { dawn: ['#b6c0c4', '#dcdcd5'], day: ['#b0bec4', '#dde1dc'], dusk: ['#a6abb3', '#d2c9be'], night: ['#1d2b46', '#34486a'] };
  const KINDS = {
    clear: { stars: 46 },
    hot: { sky: HOT, much: 1, mist: .12, dull: 0, dry: .34, stars: 30 },
    some: { stars: 20, clouds: 3 },
    cloud: { sky: GREY, much: .4, mist: .12, dull: .12, clouds: 6 },
    fog: { sky: MIST, much: .3, mist: .55, dull: .16, banks: 5 },
    drizzle: { sky: GREY, much: .3, mist: .2, dull: .2, clouds: 5, fall: 'rain', many: .45 },
    rain: { sky: WET, much: .22, mist: .22, dull: .28, clouds: 6, fall: 'rain', many: 1 },
    storm: { sky: DARK, much: .12, mist: .1, dull: .58, clouds: 7, fall: 'rain', many: 1.5, dark: true, light: true },
    snow: { sky: WHITE, much: .25, mist: .3, dull: .14, clouds: 4, fall: 'snow', many: 1 },
  };
  const PRETEND = Q.get('weather'), W = { kind: KINDS[PRETEND] ? PRETEND : 'clear', sun: { rise: 6, set: 18.5 }, snowy: '' };
  let k = KINDS[W.kind], time = 'day', now = SKIES.day;

  /* the colours for one time of day, in this weather */
  function tint(t) {
    const s = SKIES[time = t]; k = KINDS[W.kind]; W.snowy = k.fall === 'snow' ? mixed('#f5f3ec', s.high, t === 'night' ? .4 : .08) : ''; if (!k.sky) return now = s;
    const [high, low, glow = mixed(k.sky[t][1], s.glow, .6)] = k.sky[t], dark = k.dark || t === 'night';
    return now = Object.assign({}, s, {
      high, low, glow, much: s.much * k.much, far: mixed(s.far, low, .6), bank: k.dark ? mixed(s.bank, t === 'night' ? '#04070f' : '#141f2e', .62) : mixed(s.bank, low, k.mist), ink: dark ? '#f3ecdc' : place.INK, link: dark ? '#f3ecdc' : '#0f285a',
      water: s.water.map((c, i) => mixed(c, '#3e4d5a', k.dull * (1 - i * .35))), grass: s.grass.map(c => k.dry ? mixed(c, t === 'night' ? '#4d4336' : '#b8984a', k.dry) : k.fall === 'rain' ? mixed(c, '#20343c', .16) : mixed(c, low, k.mist * .6)),
    });
  }

  /* ------------------------------------------------------------------ clouds. their tops are solid, and they come apart towards the bottom */

  const sheetOf = make('div', 'clouds'), flash = make('div', 'flash'), fall = make('canvas'); back.after(flash, sheetOf); far.append(fall); fall.hidden = true;
  const SHADES = { clear: ['#fbf0e4', '#fdfbf2', '#f8dfca', '#7592bc'], cloud: ['#ffffff', '#ffffff', '#efe4da', '#5a7399'], rain: ['#46586a', '#44586a', '#454f63', '#415878'], dark: ['#22303f', '#1f2e3e', '#1e2738', '#2a3c56'] };
  const shade = () => { const i = Object.keys(SKIES).indexOf(time), group = k.dark ? 'dark' : k.fall === 'rain' ? 'rain' : k.sky ? 'cloud' : 'clear'; return mixed(now.high, SHADES[group][i], { clear: time === 'night' ? .34 : .6, cloud: .3, rain: .24, dark: .4 }[group]); };
  function cloud(seed, w, h) {
    const cv = make('canvas'), c = sheet(cv, w, h), a = cv.width, b = cv.height, n = 4 + Math.floor(hash(seed) * 3), im = c.createImageData(a, b), d = new Uint32Array(im.data.buffer), [ink] = inks(1, () => shade());
    const lumps = Array.from({ length: n }, (_, i) => { const u = (i + .5) / n, r = b * lerp(.3, .62, Math.sin(u * Math.PI)) * lerp(.72, 1.12, hash(seed + i * 3.1 + 1)); return [a * lerp(.16, .84, u + (hash(seed + i * 5.3) - .5) * .06), b - r * .62, r * lerp(1.5, 2.2, hash(seed + i * 7.7)), r]; });
    for (let y = 0; y < b; y++) { const solid = clamp((b - y) / b * 1.5 - .1, 0, 1) * 16; for (let x = 0; x < a; x++) if (solid > GRAIN[(y & 3) * 4 + (x & 3)] && lumps.some(([p, q, rx, ry]) => ((x - p) / rx) ** 2 + ((y - q) / ry) ** 2 < 1)) d[y * a + x] = ink; }
    c.putImageData(im, 0, 0); return cv;
  }
  /* new weather comes in at the same speed as the new sky, and the old weather goes out with the old one */
  const FADE = 1200, come = el => el.animate([{ opacity: 0 }, { opacity: 1 }], FADE), go = el => { el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE, fill: 'forwards' }).onfinish = () => el.remove(); };
  let clouds = [], drawn = '';
  function sizeClouds(soft) {
    const { W: w, H: h } = U, key = [w, h, place.name].join(); if (key === drawn) return; drawn = key;
    const top = U.bar.offsetHeight + 6, low = Math.max(top + 50, Math.min(h * .31, U.Y(place.horizon()) - 12 * U.P)), n = Math.round((k.clouds || 0) * (w < 620 ? .67 : 1)), many = n > 4;
    const old = clouds.map(c => c.el); if (!soft) { sheetOf.replaceChildren(); back.querySelectorAll('.mist').forEach(m => m.remove()); }
    clouds = Array.from({ length: n }, (_, i) => {
      const s = i * 11 + 40, far = hash(s), cw = Math.round(clamp(w * (many ? .3 : .2), 150, 460) * lerp(.6, 1.1, far)), ch = Math.round(cw * lerp(.16, .24, hash(s + 1))), el = cloud(s, cw, ch);
      el.style.top = Math.round(lerp(top, low - ch, hash(s + 2))) + 'px'; return { el, w: cw, x: (i + hash(s + 3) * .8) / n * (w + cw) - cw, v: lerp(1.5, 5, far) };
    });
    sheetOf.append(...clouds.map(c => c.el));
    for (let i = 0; i < (k.banks || 0); i++) {
      const s = i * 17 + 200, cw = Math.round(Math.max(520, w * lerp(.55, 1.05, hash(s)))), ch = Math.round(lerp(110, 190, hash(s + 1))), el = mist(s, cw, ch), up = [4, 60, 128, 205, 290][i];
      el.style.top = -up - ch + 'px'; back.append(el); clouds.push({ el, w: cw, x: (i * .37 % 1) * (w + cw) - cw * .8, v: lerp(4, 11, hash(s + 2)) });
    }
    putClouds(0); if (soft) { old.forEach(go); clouds.forEach(c => come(c.el)); }
  }
  function putClouds(dt) { clouds.forEach(c => { c.x += c.v * dt; if (c.x > U.W) c.x = -c.w; c.el.style.transform = `translate3d(${Math.round(c.x)}px,0,0)`; }); }
  /* fog lies in long flat patches over the water, with no edges */
  function mist(seed, w, h) {
    const cv = make('canvas', 'mist'), c = sheet(cv, w, h), a = cv.width, b = cv.height, im = c.createImageData(a, b), d = new Uint32Array(im.data.buffer), night = time === 'night', n = 10;
    const ink = mixed(now.low, night ? '#7d93b3' : '#ffffff', night ? .26 : .5), shades = inks(n, u => [ink, u * .8]), lumps = [0, 1, 2].map(i => [a * lerp(.3, .7, hash(seed + i * 2.7)), b * lerp(.42, .58, hash(seed + i * 4.1)), a * lerp(.2, .3, hash(seed + i * 6.3)), b * lerp(.26, .42, hash(seed + i * 8.9))]);
    for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) {
      let v = 0; for (const [p, q, rx, ry] of lumps) v += Math.max(0, 1 - ((x - p) / rx) ** 2 - ((y - q) / ry) ** 2) ** 2 * .6;
      const at = Math.min(1, v) * n, k = Math.floor(at); d[y * a + x] = shades[Math.min(n, k + ((at - k) * 16 > GRAIN[(y & 3) * 4 + (x & 3)] ? 1 : 0))];
    }
    c.putImageData(im, 0, 0); return cv;
  }
  /* on a clear night */
  function stars() {
    if (time !== 'night' || !k.stars) return;
    const c = air.getContext('2d'), { width: w, height: h } = air, n = Math.round(k.stars * clamp(U.W * U.H / 1.3e6, .4, 1.6)), top = U.bar.offsetHeight / DOT;
    for (let i = 0; i < n; i++) { const big = hash(i + 900) > .86; c.fillStyle = mixed(now.high, '#f3ecdc', lerp(.25, .75, hash(i + 700))); c.fillRect(Math.floor(hash(i + 800) * w), Math.floor(lerp(top, h * .5, hash(i + 850) ** 1.4)), big ? 2 : 1, big ? 2 : 1); }
  }

  /* ------------------------------------------------------------------ what falls. in dots. when there's water it lands all over the pond, and makes a small ring. when there isn't, it lands on the grass */

  const drops = [], rings = [];
  const line = () => Math.round(U.Y(U.R - pond.level) / DOT), wet = () => pond.level > U.GROUND + 4;
  function drop(d, first) {
    const top = line(), h = fall.height, deep = wet() ? Math.random() ** 1.15 : 0, near = wet() ? deep : Math.random(), size = lerp(.55, 1, near);
    if (k.fall === 'snow') Object.assign(d, { end: wet() ? lerp(top + 3, h, deep) : top + 1, len: Math.random() < size * .6 ? 2 : 1, v: lerp(14, 30, near) * lerp(.8, 1.2, Math.random()), sway: Math.random() * 6 });
    else Object.assign(d, { end: wet() ? lerp(top + 3, h, deep) : top, len: Math.round(lerp(5, 11, near) * (k.many > 1 ? 1.25 : k.many < 1 ? .7 : 1)), v: lerp(230, 380, near) * (k.many < 1 ? .7 : 1), size });
    d.x = Math.random() * (fall.width + 60); d.y = first ? Math.random() * d.end : -Math.random() * 40;
  }
  let inkSky = '', inkWater = '';
  function sizeFall(soft) {
    if (soft && k.fall && fall.hidden) come(fall); fall.hidden = !k.fall; if (!k.fall) { drops.length = rings.length = 0; return; }
    sheet(fall, U.W, U.H); const n = Math.round((k.fall === 'snow' ? 90 : 84) * k.many * clamp(U.W * U.H / 1.3e6, .35, 1.5)), dark = k.dark || time === 'night';
    inkSky = k.fall === 'snow' ? mixed('#fdfcf7', now.high, time === 'night' ? .3 : .05) : mixed(now.high, dark ? '#c3d6e6' : '#1d3550', dark ? .42 : .46); inkWater = k.fall === 'snow' ? inkSky : mixed(now.water[0], '#e4edf1', .42);
    while (drops.length < n) { const d = {}; drop(d, true); drops.push(d); } drops.length = n; paint();
  }
  function paint() {
    const c = fall.getContext('2d'), top = line(), snow = k.fall === 'snow'; c.clearRect(0, 0, fall.width, fall.height); c.globalAlpha = snow ? .9 : .5;
    [false, true].forEach(low => {
      c.fillStyle = low ? inkWater : inkSky;
      drops.forEach(d => { if (d.y > top !== low) return; if (snow) return c.fillRect(Math.round(d.x + Math.sin(d.y * .05 + d.sway) * 5), Math.round(d.y), d.len, d.len); const s = Math.ceil(d.len / 3), x = Math.round(d.x), y = Math.round(d.y) - d.len; for (let i = 0; i < 3; i++) c.fillRect(x - i, y + i * s, 1, s); });
    });
    c.fillStyle = inkWater;
    rings.forEach(r => {
      c.globalAlpha = .5 * (1 - r.t);
      if (r.dry) { c.fillStyle = inkSky; const o = r.t < .45 ? 1 : 2; c.fillRect(r.x - o, r.y - o, 1, 1); c.fillRect(r.x + o, r.y - o, 1, 1); return; }
      const w = Math.round(1 + r.t * 7 * r.size), h = Math.max(1, Math.round(w * .3)); c.fillRect(r.x - w + 1, r.y - h, w * 2 - 1, 1); c.fillRect(r.x - w + 1, r.y + h, w * 2 - 1, 1); c.fillRect(r.x - w, r.y - h + 1, 1, h * 2 - 1); c.fillRect(r.x + w, r.y - h + 1, 1, h * 2 - 1);
    });
    c.globalAlpha = 1;
  }
  function tickFall(dt) {
    if (!k.fall) return;
    drops.forEach(d => {
      const slope = Math.ceil(d.len / 3); d.y += d.v * dt; if (k.fall === 'rain') d.x -= d.v * dt / slope; if (d.y < d.end) return;
      if (k.fall === 'rain') rings.push({ x: Math.round(d.x), y: Math.round(d.end), t: 0, dry: !wet(), size: d.size }); drop(d);
    });
    for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt / (r.dry ? .16 : .55); if (r.t >= 1) rings.splice(i, 1); }
    paint();
  }

  /* ------------------------------------------------------------------ lightning, a long way off. the sky gets a little lighter and goes back. it never flickers, and it's never quick */

  let bolt = 7, lit = 0;
  function tickFlash(dt) {
    if (!k.light) { if (lit) { lit = 0; flash.style.opacity = 0; } return; }
    if ((bolt -= dt) < 0) { bolt = 13 + Math.random() * 16; lit = 1.5; }
    if (lit > 0) { lit = Math.max(0, lit - dt); const u = 1 - lit / 1.5; flash.style.opacity = .2 * (u < .14 ? u / .14 : (1 - (u - .14) / .86) ** 2); }
  }

  /* ------------------------------------------------------------------ finding out. it's kept in this tab for half an hour, so that he doesn't ask again on the next page they open. the sky changes when the answer comes */

  const KEY = 'the-sky', HALF_AN_HOUR = 18e5;
  W.known = !!KINDS[PRETEND]; W.checked = false;                         // known: he has nothing to ask about. checked: he looked it up
  const keep = d => { try { sessionStorage.setItem(KEY, JSON.stringify(Object.assign({}, d, { at: Date.now() }))); } catch (e) { /* he forgets */ } };
  function take(d) {
    if (!d || !KINDS[d.kind]) return false;
    if (d.ahead !== undefined) {                                         // he looked this one up, so it says when it gets dark there too
      /* where they are is a guess, from their connection. if it isn't the same time there as it is on their clock then it's a bad guess, and the clock wins */
      if (!(Math.abs(d.ahead + new Date().getTimezoneOffset()) <= 90)) return false;
      W.checked = true; if (!Q.get('hour')) W.sun = { rise: d.rise / 60, set: d.set / 60 };
    }
    W.kind = d.kind; return W.known = true;
  }
  if (!W.known) try { const was = JSON.parse(sessionStorage.getItem(KEY)); if (was && Date.now() - was.at < HALF_AN_HOUR) take(was); } catch (e) { /* he forgets */ }

  /* they told him */
  function told(kind) { const d = { kind }; if (take(d)) keep(d); }
  /* this is the only thing on the site that uses where somebody is. it needs a yes first, and each yes is for one look. nothing else may call it. gives back what it's like, or '' if he couldn't find out */
  async function check() {
    try {
      const r = await Promise.race([fetch('/api/sky', { cache: 'no-store' }), new Promise((_, no) => setTimeout(no, 7000))]), d = r.status === 200 && await r.json();
      if (!take(d)) return ''; keep(d); return W.kind;
    } catch (e) { return ''; }
  }
  /* and this takes the yes back */
  function forget() { try { sessionStorage.removeItem(KEY); } catch (e) { /* there was nothing to forget */ } Object.assign(W, { kind: 'clear', sun: { rise: 6, set: 18.5 }, checked: false }); }

  return Object.assign(W, {
    KINDS, told, check, forget, tint, size(soft) { stars(); sizeClouds(soft); sizeFall(soft); },
    tick(dt) { if (CALM) return; putClouds(dt); tickFall(Math.min(dt, .05)); tickFlash(dt); },
  });
})();
