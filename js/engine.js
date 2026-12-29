/* The machinery: sizes, time, sound, gunn's body, his voice, his tongue, splats, fractions, and what he remembers.
   The place he lives in (the sky, the water, the plug) is in pond.js. The other files hang their parts off U.
   Everything is drawn on a grid of big pixels ("cells", P css pixels each). x and y are in cells unless a name ends in px. */
const U = (() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const snug = s => typeof s === 'string' ? s.replace(/ (?=[?!])/g, '\u00a0') : s;                         // there's a space before a ? or a !. this keeps the mark from ending up alone on the next line
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = snug(text); return e; };
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const hyp = Math.hypot, TAU = Math.PI * 2;
  const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TOUCH = matchMedia('(pointer: coarse)').matches;
  const Q = new URLSearchParams(location.search);

  const sky = $('#sky'), stage = $('#stage'), ctx = stage.getContext('2d'), gooCv = $('#goo'), gctx = gooCv.getContext('2d');
  const page = $('#page'), bar = $('#bar'), ways = $('#ways'), counts = $('#counts');

  /* rate: how fast time goes. rush: how much faster, while somebody is skipping something */
  const U = { mode: 'home', modes: {}, P: 4, W: 0, H: 0, C: 0, R: 0, OX: 0, OY: 0, clock: 0, run: 0, pointer: null, rate: 1, rush: 1, keyboard: false, shake: 0, paused: false };

  /* lists: shuffled so nothing repeats until it has all been used, or in order */
  const bags = {}, seqs = {};
  const bag = (key, list) => {
    let b = bags[key];
    if (!b || !b.left.length) {
      const last = b && b.last, left = list.slice().sort(() => Math.random() - .5);
      if (left.length > 1 && left[left.length - 1] === last) left.reverse();
      b = bags[key] = { left };
    }
    return b.last = b.left.pop();
  };
  const next = (key, list) => list[(seqs[key] = (seqs[key] === undefined ? 0 : seqs[key] + 1)) % list.length];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ------------------------------------------------------------------ what he remembers between visits */

  const KEY = 'the-frog-remembers';
  const blank = () => ({ v: 2, purse: ['0', '1'], owes: ['0', '1'], own: {}, wear: {}, tally: { you: 0, him: 0 }, won: {}, best: {}, scheme: null, pitch: 0, fed: 0, place: '', asks: 0, found: false, check: '' });
  const mem = blank();
  try { const was = JSON.parse(localStorage.getItem(KEY) || '{}'); if (was.v === 2) Object.assign(mem, was); } catch (e) { /* a private window. he forgets */ }
  const remember = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* same */ } };

  /* the date decides what the shop has. ?date=2027-06-01 pretends */
  const pretend = { date: Q.get('date') || '', place: Q.get('place') || '' };
  const today = () => { const d = pretend.date && new Date(pretend.date + 'T12:00'); return d && !isNaN(d) ? d : new Date(); };

  /* ------------------------------------------------------------------ size */

  const X = c => c * U.P + U.OX, Y = c => c * U.P + U.OY;                               // cells to css px
  const cellX = px => (px - U.OX) / U.P, cellY = py => (py - U.OY) / U.P;               // and back
  const small = () => U.W < 620;

  /* the four heights that matter, as rows. they stay where they are once the page has a size, except that in a short window he floats lower while there's a puzzle up */
  const GROUND = 6;                                                                     // how thick the floor is
  const ground = () => U.R - GROUND;                                                    // what he stands on when there's no water
  const talk = () => small() ? clamp(Math.round(U.R * .235), clamp(Math.round(U.R * .27), 40, 50), 68) : clamp(Math.round(U.R * .205), 34, 50);
  const seat = () => U.R - talk() + Math.round(U.pond.low);                             // where his lily pad floats. what he says goes underneath
  const brim = () => seat() - (U.H < 400 ? 8 : 15);                                     // where a sheet of paper meets the water. on a phone that's lying on its side it comes closer to him

  function size() {
    const W = U.W = document.documentElement.clientWidth, H = U.H = innerHeight;
    const P = U.P = W < 620 || H < 480 ? 3 : W > 1900 && H > 1000 ? 5 : 4;
    U.C = Math.ceil(W / P); U.R = Math.ceil(H / P); U.OX = W - U.C * P; U.OY = H - U.R * P;
    [stage, gooCv].forEach(cv => { cv.width = U.C; cv.height = U.R; Object.assign(cv.style, { left: U.OX + 'px', top: U.OY + 'px', width: U.C * P + 'px', height: U.R * P + 'px' }); });
    document.documentElement.style.setProperty('--p', P + 'px');
    sky.style.height = H + 'px'; gooOld = true;
    U.place.size();
    if (!gunn.hop) { if (U.pond.moving && !U.pond.wet) [gunn.x, gunn.y] = [middle(), stand()]; else sit(); }      // while he's busy with the plug he's in the middle
    fitPage(); showHud();
    const m = U.modes[U.mode]; if (m && m.size) m.size();
  }

  /* ------------------------------------------------------------------ time */

  const waits = [], tweens = [];
  const wait = s => new Promise(r => waits.push({ at: U.clock + s, r }));
  const until = fn => new Promise(r => waits.push({ fn, r }));
  const ease = { in: t => t * t, out: t => 1 - (1 - t) ** 2, soft: t => t * t * (3 - 2 * t), back: t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2 };
  const tween = (secs, fn, how = ease.soft) => new Promise(r => { fn(how(0), 0); tweens.push({ t: 0, secs, fn, how, r }); });
  function tickWaits(dt) {
    for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i], k = Math.min(1, (w.t += dt) / w.secs); w.fn(w.how(k), k); if (k >= 1) { tweens.splice(i, 1); w.r(); } }
    for (let i = waits.length - 1; i >= 0; i--) { const w = waits[i]; if (w.fn ? w.fn() : U.clock >= w.at) { waits.splice(i, 1); w.r(); } }
  }

  /* ------------------------------------------------------------------ sound. nothing plays until you say yes to a game.
     the water is recordings of real water, in sounds/. they're fetched while you're on the front page. everything else is made here */

  const WATER = ['pop', 'rise', 'drain', 'splash', 'splash2'], sent = {}, clips = {}, playing = new Set();
  const snd = {
    ctx: null, on: true,
    fetch() { WATER.forEach(k => { sent[k] = sent[k] || fetch(`sounds/${k}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null); }); },
    start() {
      try { this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)(); this.ctx.resume(); } catch (e) { this.on = false; return; }
      this.fetch(); WATER.forEach(k => { if (k in clips) return; clips[k] = null; sent[k].then(b => { if (b) this.ctx.decodeAudioData(b, a => { clips[k] = a; }, () => {}); }); });
    },
    /* plays a recording. swell: it starts quietly and takes that many seconds to get to its full loudness. gives back a function that fades it out */
    play(k, vol, swell = 0, speed = 1) {
      const a = clips[k]; if (!this.ctx || !this.on || !a) return () => {};
      const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), t = this.ctx.currentTime; s.buffer = a; s.playbackRate.value = speed;
      g.gain.setValueAtTime(swell ? vol * .3 : vol, t); if (swell) g.gain.linearRampToValueAtTime(vol, t + swell);
      const stop = (secs = .1) => { const now = this.ctx.currentTime, v = g.gain.value; g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(v, now); g.gain.linearRampToValueAtTime(0, now + secs); s.stop(now + secs); };
      s.connect(g).connect(this.ctx.destination); s.onended = () => playing.delete(stop); playing.add(stop); s.start(); return stop;
    },
    turn(on) { this.on = on; if (!on) playing.forEach(stop => stop()); },
    tone(f, to, d, vol = .05, type = 'square', delay = 0) {
      if (!this.ctx || !this.on) return;
      const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + d + .02);
    },
    noise(d, vol, cut, to = cut) {
      if (!this.ctx || !this.on) return;
      const n = Math.floor(this.ctx.sampleRate * d), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), a = b.getChannelData(0), t = this.ctx.currentTime;
      for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
      s.buffer = b; f.type = 'lowpass'; f.frequency.setValueAtTime(cut, t); f.frequency.linearRampToValueAtTime(to, t + d); g.gain.value = vol;
      s.connect(f).connect(g).connect(this.ctx.destination); s.start();
    },
    flick() { this.tone(260, 920, .08, .04, 'triangle'); },
    splat() { this.noise(.13, .16, 900); this.tone(190, 60, .11, .07, 'sine'); },
    talk(p = 1) { this.tone(rand(150, 185) * p, 120 * p, .045, .024, 'square'); },
    lost() { this.tone(420, 130, .28, .035, 'square'); },
    back() { this.tone(330, 660, .1, .03, 'triangle'); },
    good() { this.tone(520, 520, .07, .03); this.tone(780, 780, .12, .03, 'square', .08); },
    no() { this.tone(150, 110, .16, .04); },
    splash() { this.play(next('splash', ['splash', 'splash2']), .36, 0, rand(.95, 1.07)); },
    tick() { this.tone(900, 900, .03, .014); },
    boom() { this.noise(.9, .35, 420); this.tone(120, 25, .7, .14, 'sine'); },
    pop(vol = .5) { this.play('pop', vol); },
    thud() { this.tone(120, 45, .16, .14, 'sine'); this.noise(.07, .1, 500); },
    water(secs) { return this.play('rise', .42, secs * .7); },
    gurgle() { this.play('drain', .42); },
    paper() { this.noise(.16, .05, 3800, 1600); },
  };

  /* ------------------------------------------------------------------ gunn */

  const gunn = { x: 0, y: 0, rest: 'normal', mood: null, moodT: 0, since: 0, aim: null, look: [0, 0], blink: 2, t: 0, gulp: 0, talk: false, open: false, hop: null, tint: '', tintT: 0, spill: 0, set: null, plug: false, hide: false };
  const feel = (f, mood, s = 1.8) => { if (f.mood !== mood) f.since = f.t; f.mood = mood; f.moodT = s; };
  const mouthOf = f => ({ x: f.x + GUNN_MOUTH.x, y: f.y + GUNN_MOUTH.y });

  const wearing = () => { const w = {}; Object.entries(mem.wear).forEach(([slot, id]) => { if (WEAR[id]) w[slot] = id; }); if (U.pond.wet && !w.head && !w.cover) w.bloom = 'bloom'; return w; };
  const has = id => Object.values(mem.wear).includes(id);
  /* how much of his box is empty above him, so his words clear whatever is on his head */
  let roomKey = '', room = 20;
  const headroom = () => { const w = wearing(), k = JSON.stringify(w); if (k !== roomKey) { roomKey = k; room = gunnGrid({ wear: w, arms: w.hand ? 'hand' : 'rest' }).findIndex(r => r.some(c => c !== '.')); } return room; };

  /* where he goes: the corner of the page, his lily pad, or in the water with only his eyes out */
  const stand = () => ground() - GUNN_H + 1;                                             // the top of his box, when his feet are on the floor
  const corner = () => [U.C - (mem.wear.hand ? 47 : 40), stand()];                      // he makes room for what he's holding
  const middle = () => Math.round(U.C / 2 - GUNN_CX);
  const onPad = () => [middle(), seat() + Math.round(U.pond.drop) + 3 + bob() - GUNN_H];
  const DIP = { eyes: 35, mouth: 41 };
  const inWater = () => [middle(), seat() + 2 - Math.round(U.pond.dip) + bob()];
  const bob = () => CALM ? 0 : Math.round(Math.sin(U.clock * 1.7) * .9);
  const spot = () => !U.pond.wet ? corner() : U.pond.swim ? inWater() : onPad();
  const sit = () => { [gunn.x, gunn.y] = spot(); };

  function hopTo(f, to, n, secs, height) {
    return new Promise(res => { f.hop = { x0: f.x, y0: f.y, to, n: CALM ? 1 : n, secs, t: 0, height: CALM ? 6 : height, res, k: -1 }; });
  }

  function tickGunn(f, dt) {
    f.t += dt;
    if (f.moodT > 0 && (f.moodT -= dt) <= 0) { f.mood = null; f.since = f.t; }
    if (f.tintT > 0 && (f.tintT -= dt) <= 0) f.tint = '';
    if ((f.blink -= dt) < -.13) f.blink = Math.random() < .2 ? .25 : rand(2, 5);
    if (f.gulp > 0) f.gulp -= dt;
    if (f.aim) f.look = [clamp(Math.round((f.aim.x - f.x - 21) / 20), -2, 2), clamp(Math.round((f.aim.y - f.y - 28) / 24), -2, 2)]; else f.look = [0, 0];
    if (f.hop) {
      const h = f.hop, [tx, ty] = h.to(); h.t += dt / h.secs;
      if (h.t >= 1) { f.hop = null; f.x = tx; f.y = ty; f.land = f.t; h.res(); return; }
      const u = h.t * h.n, k = Math.floor(u), a = clamp((u - k - .24) / .76, 0, 1), p = (k + a) / h.n;        // he squats for the first quarter of each hop
      if (k !== h.k) { h.k = k; if (k) snd.tone(200, 320, .09, .025, 'triangle'); }
      f.air = a; f.x = lerp(h.x0, tx, p); f.y = lerp(h.y0, ty, p) - Math.sin(a * Math.PI) * h.height;
    }
  }

  /* small things that float up from him: hearts, z's, steam */
  const puffs = [];
  const PUFF = {
    hearts: ['.tt.tt.', 'tpttttt', '.ttttt.', '..ttt..', '...t...'], zzz: ['kkkk', '..k.', '.k..', 'kkkk'],
    steam: ['.bb.', 'baab', 'baab', '.bb.'], shine: ['..y..', '..y..', 'yyqyy', '..y..', '..y..'], bubbles: ['.TT.', 'T..T', 'T..T', '.TT.'], drops: ['T', 'T'],
  };
  function puff(kind, x, y, o = {}) { if (puffs.length < 60) puffs.push(Object.assign({ kind, x, y, vx: rand(-4, 4), vy: -13, life: 1.1, t: 0 }, o)); }
  function tickPuffs(dt) { for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.t += dt; p.x += p.vx * dt + Math.sin(p.t * 6 + i) * 6 * dt; p.y += p.vy * dt; if (p.t > p.life || (p.top && p.y < p.top())) puffs.splice(i, 1); } }
  const drawPuffs = c => puffs.forEach(p => { if (p.t < p.life * .8 || Math.floor(p.t * 20) % 2) c.drawImage(p.kind === 'zzz' ? paperEdge('zzz', sprite('puff-zzz', PUFF.zzz)) : sprite('puff-' + p.kind, PUFF[p.kind]), Math.round(p.x - 2), Math.round(p.y - 2)); });

  const LOOKS = ['ball', 'pup', 'eyes', 'mouth', 'arms', 'blush', 'lid', 'under', 'slant', 'sq', 'puff', 'tint', 'wet', 'extra'];
  const TALK = { grin: 'cat', wail: 'wavy', grit: 'flat', o: 'tiny', open: 'smile', yawn: 'o' };             // the other half of each mouth
  const MOVES_EYES = { suspicious: 1, thinking: 1, sulking: 1, bored: 1, shrug: 1 };
  function drawGunn(c, f, dt) {
    if (f.hide) return;
    const eating = f.gulp > 0 && !f.open, m = MOODS[eating ? 'munch' : f.mood || f.rest] || {}, t = f.t, age = t - f.since, o = { wear: wearing() };
    LOOKS.forEach(k => { if (m[k] !== undefined) o[k] = m[k]; });
    const slow = CALM ? 0 : 1; let dx = 0, dy = 0;

    if (m.move === 'hop' && !f.hop) { const s = Math.abs(Math.sin(t * 8.5)); dy = -Math.round(s * 4) * slow; o.sq = s < .3 ? 1 : 0; }
    if (m.move === 'wave') o.arms = Math.floor(t * 6 * (slow || .4)) % 2 ? 'wave2' : 'wave';
    if (m.move === 'sway') dx = Math.round(Math.sin(t * 3.4) * 1.4) * slow;
    if (m.move === 'jolt') { dy = age < .3 ? -Math.round(Math.sin(age / .3 * Math.PI) * 6) * slow : 0; o.sq = age < .3 ? -2 : 0; if (age > .7) o.arms = 'cheeks'; }
    if (m.move === 'shake') dx = (Math.floor(t * 13) % 2) * slow;
    if (m.move === 'tremble') dx = (Math.floor(t * 9) % 4 === 0 ? 1 : 0) * slow;
    if (m.move === 'sob') { const s = Math.floor(t * 5) % 4; o.sq = s === 0 ? 2 : s === 2 ? 0 : 1; dy = s === 0 ? 1 : 0; if (Math.floor(t / 1.1) % 3 === 2) o.arms = 'cheeks'; }
    if (m.move === 'chew') { const s = Math.floor(t * 7) % 2; o.puff = s ? 2 : 1; o.mouth = s ? 'munch' : 'tiny'; o.sq = s; }
    if (/tears|sweat|drool/.test(o.extra || '') || o.wet || o.wear.skin) o.frame = Math.floor(t * (o.extra === 'tears' ? 10 : 7)) % 40;

    o.look = m.look && (MOVES_EYES[f.mood] || !f.aim) ? m.look : f.look;
    if (f.open) Object.assign(o, { mouth: 'maw', eyes: '', lid: 0, slant: 0, pup: 'big', puff: 0, extra: '', look: f.look, arms: o.arms === 'cheeks' || o.arms === 'chin' ? 'rest' : o.arms });
    else if (f.talk && !eating) { if (Math.floor(t * 9) % 2) o.mouth = TALK[o.mouth] || 'open'; }
    else if (!o.puff && Math.sin(t * 2.2) > .5) o.puff = 1;                                                 // breathing
    if (f.blink < 0 && !o.eyes && !f.open) o.eyes = 'flat';
    if (f.tint) { o.tint = f.tint; }
    if (f.hop) { o.sq = f.air <= 0 ? 2 : f.air < .5 ? -2 : -1; o.arms = f.air > 0 ? 'up' : 'rest'; }
    else if (f.land && t - f.land < .16) o.sq = 2;
    if (o.wear.hand && (!o.arms || o.arms === 'rest')) o.arms = 'hand';
    if (f.squeeze > 0) { f.squeeze -= dt; o.sq = Math.floor(f.squeeze * 14) % 2 ? 3 : -1; }
    if (f.set) { const { dx: a = 0, dy: b = 0, ...rest } = f.set; dx += a; dy += b; Object.assign(o, rest); }      // whatever the pond wants him to do

    const x = Math.round(f.x + dx), y = Math.round(f.y + dy);
    c.drawImage(gunnSprite(o), x, y);
    if (f.plug) c.drawImage(sprite('plug', PLUG), x + 13, y + headroom() - PLUG.length + (o.sq < 0 ? -2 : o.sq > 1 ? 2 : 0) + 1);   // on his head, because where else would he put it

    /* the things that float up. and three small lines by his mouth while he's talking */
    if (!CALM && /hearts|zzz|steam|shine/.test(o.extra || '') && (f.spill -= dt) <= 0) {
      const side = f.side = -(f.side || 1);
      if (o.extra === 'hearts') puff('hearts', x + 21 + side * rand(10, 17), y + 22), f.spill = .34;
      if (o.extra === 'steam') { puff('steam', x + 7, y + 24, { vx: -14 }); puff('steam', x + 36, y + 24, { vx: 14 }); f.spill = .42; }
      if (o.extra === 'zzz') puff('zzz', x + 10, y + 20, { vx: -7, vy: -9, life: 2 }), f.spill = .95;
      if (o.extra === 'shine') puff('shine', x + 21 + side * 17, y + rand(20, 32), { vx: 0, vy: 0, life: .4 }), f.spill = .5;
    }
    if (f.talk && !U.pond.wet && !f.hop && Math.floor(t * 9) % 2) { c.fillStyle = U.place.now.ink; [[2, 21, 3, 1], [0, 25, 3, 1], [5, 18, 1, 2], [4, 17, 1, 1]].forEach(([a, b, w, h]) => c.fillRect(x + a, y + b, w, h)); }
    if (f.talk && U.pond.swim && !CALM && Math.random() < .1) puff('bubbles', x + 21 + (Math.random() < .5 ? -1 : 1) * rand(15, 19), seat() + 7, { vx: 0, vy: -9, life: .7 });
  }

  /* for people using the keyboard: put them on the first thing they can press */
  const toKeys = el => { if (!U.keyboard) return; const b = $('button:not(:disabled),a,[tabindex="0"]', el); if (b) b.focus({ preventScroll: true }); };

  /* ------------------------------------------------------------------ his voice. no box: he talks straight onto the sky, or onto the water */

  const LOUD = { excited: 1.25, hello: 1.2, love: 1.15, crying: 1.3, shock: 1.35, sad: .85, bored: .86, angry: .78, sulking: .8, suspicious: .9, tight: 1.3, spicy: 1.4 };
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const fill = (text, d = {}) => snug(text.replace(/\{(\w+)\}/g, (_, k) => k === 'mouse' ? (TOUCH ? 'finger' : 'mouse') : k === 'tap' ? (TOUCH ? 'tap' : 'click') : k === 'show' ? bag('show', LINES.shows) : d[k] === undefined ? '' : d[k]));
  /* '[sad] oh. [happy] ok.' is one line with two feelings in it */
  function read(line) {
    const moods = []; let text = '';
    line.split(/(\[[a-z]+\])/).forEach(p => { const m = /^\[([a-z]+)\]$/.exec(p); if (m) moods.push({ at: text.length, mood: m[1] }); else text += !text || text.endsWith(' ') ? p.trimStart() : p; });
    text = text.trimEnd(); moods.forEach(m => { m.at = Math.min(m.at, text.length); });           // a line can end on a face. he makes it when he has finished talking
    if (mem.wear.voice === 'accent' && Math.random() < .55 && !/[?…]$|innit/.test(text)) text = text.replace(/[.!]*$/, e => ', innit' + (e || ''));
    return { text, moods };
  }

  const voice = (() => {
    const who = gunn, el = make('div', 'say'), words = make('div', 'words'), ink = make('p', 'ink'), picksEl = make('div', 'picks'), said = make('div', 'said');
    said.setAttribute('role', 'status'); words.setAttribute('aria-hidden', 'true');
    words.append(ink); el.append(words, picksEl); el.hidden = true; sky.append(el, said);
    let text = '', moods = [], n = 0, hold = 0, picks = null, res = null, since = 0, leads = false;            // leads: there's a question at the end of this
    const place = () => !U.pond.wet
      ? { x: X(gunn.x + 36), y: Y(gunn.y + headroom() - 2) }
      : { x: U.W / 2, y: Y(seat() + (U.pond.swim ? 6 : 11)), wet: true };
    const show = () => { const k = Math.floor(n), rest = text.slice(k); ink.innerHTML = esc(text.slice(0, k)) + (rest ? `<i>${esc(rest)}</i>` : ''); };
    const mood = () => { while (moods.length && n >= moods[0].at) feel(who, moods.shift().mood, 99); };
    const ready = () => { if (!picksEl.classList.contains('wait')) return; picksEl.classList.remove('wait'); if (picks && U.pond.wet) toKeys(picksEl); };
    const finish = v => { const r = res; res = null; picks = null; el.hidden = true; hush(null); who.talk = false; if (who.moodT > 2) who.moodT = 1.3; if (r) r(v); };
    const one = (line, o) => {
      if (res) finish('cut');
      ({ text, moods } = read(line)); n = 0; picks = o.picks || null; since = U.clock;
      hold = o.hold !== undefined ? o.hold : picks ? 15 : 1.3 + text.length * .036;
      if (CALM) { n = text.length; hold += n / 30; }                                         // it all comes at once, so it stays longer
      said.textContent = text; picksEl.innerHTML = ''; picksEl.hidden = !picks; picksEl.className = 'picks wait' + (picks && picks.length > 3 ? ' many' : '');
      (picks || []).forEach((p, i) => {                                                     // a choice is a button, or a real link if it goes somewhere
        const b = make(p.href ? 'a' : 'button', 'lnk', p.t || p);
        if (p.href) { b.href = p.href; b.target = '_blank'; b.rel = 'noopener'; }
        b.onclick = e => { e.stopPropagation(); finish(i); }; picksEl.append(b);
      });
      el.hidden = false; show(); mood(); v.put();
      return new Promise(r => { res = r; });
    };
    /* on the water he talks underneath himself. if there isn't room there for all of it he says it in parts, a sentence or two at a time, so he's never behind his own words */
    function parts(line, asks) {
      const at = place(), room = U.H - at.y - U.P, shut = el.hidden; if (!at.wet) return [line];
      const tall = (s, last) => { ink.textContent = s.replace(/\[[a-z]+\] */g, ''); picksEl.hidden = !last; return el.offsetHeight; };
      picksEl.replaceChildren(...(asks || []).map(p => make('span', 'lnk', p.t || p))); el.classList.add('wet'); el.hidden = false;
      const bits = [], before = []; let from = 0, title = false, mood = '';
      for (let i = 0; i <= line.length; i++) {                                              // sentences, but not the ones inside a title: "tomorrow bless you, mr. noname"
        if (line[i] === '"') title = !title;
        if (i === line.length || (line[i] === ' ' && !title && /[.?!]"?$/.test(line.slice(from, i)))) { const b = line.slice(from, i), m = b.match(/\[[a-z]+\]/g); before.push(/^\[/.test(b) ? '' : mood); bits.push(b); if (m) mood = m[m.length - 1]; from = i + 1; }
      }
      if (bits.length > 1 && /^(\[[a-z]+\]\s*)+$/.test(bits[bits.length - 1])) { bits.splice(-2, 2, bits.slice(-2).join(' ')); before.pop(); }     // a face with no words after it stays with the last ones
      const some = (a, b) => (before[a] ? before[a] + ' ' : '') + bits.slice(a, b).join(' '), end = bits.length, out = []; let last = tall(line, asks) <= room ? 0 : end - 1, a = 0;
      while (last > 0 && tall(some(last - 1, end), asks) <= room) last--;
      while (a < last) { let b = a + 1; while (b < last && tall(some(a, b + 1)) <= room) b++; out.push(some(a, b)); a = b; }
      out.push(last ? some(last, end) : line); el.hidden = shut; return out;
    }
    words.onclick = () => { if (n < text.length) n = text.length; else if (!picks) finish('late'); };   // tap his words to hurry him
    const v = {
      el, who,
      get open() { return !el.hidden; }, get asking() { return !!picks || leads; }, get age() { return U.clock - since; }, get text() { return text; },
      async say(line, o = {}) {
        if (res) finish('cut');
        const all = [].concat(line).map(l => fill(l)), list = all.flatMap((l, i) => { const end = i === all.length - 1, p = parts(l, end && o.picks); return p.map((s, k) => [s, k < p.length - 1 ? { hold: .7 + s.length * .02 } : end ? o : { hold: o.gap }]); });
        leads = !!o.picks && list.length > 1; const mine = v.turn = {};
        for (let i = 0; i < list.length; i++) { const r = await one(...list[i]); if (r === 'cut' || i === list.length - 1) { if (v.turn === mine) leads = false; return r; } }
      },
      parts, hush() { finish('cut'); },
      put() {
        const at = place(), P = U.P;
        el.classList.toggle('wet', !!at.wet);
        const w = el.offsetWidth, h = el.offsetHeight, left = at.wet ? at.x - w / 2 : at.x - w;
        el.style.left = Math.round(clamp(left, 3 * P, Math.max(3 * P, U.W - w - 3 * P))) + 'px';
        const top = at.wet ? Math.min(at.y, U.H - h - P) : Math.max(P, at.y - h); el.style.top = Math.round(top) + 'px'; el.classList.toggle('over', !!at.wet && top < at.y - 1);      // over: on a short phone a long sentence goes over the edge of his pad
        v.box = at.wet && [cellX(at.x - w / 2) - 2, cellY(top) - 1, cellX(at.x + w / 2) + 2, cellY(top + h) + 1]; hush(v.box);
      },
      tick(dt) {
        if (el.hidden) return;
        this.put();
        if (n < text.length) {
          const was = Math.floor(n); n = Math.min(text.length, n + dt * 42 * (/[.?!]/.test(text[was - 1]) && text[was] === ' ' ? .14 : 1));   // he takes a breath after a full stop
          who.talk = !/[.?!]/.test(text[was - 1] || ''); mood();
          if (Math.floor(n) !== was) { show(); if (was % 3 === 0 && text[was] !== ' ') snd.talk(LOUD[who.mood] || 1); }
          if (n >= text.length) { who.talk = false; ready(); }
        } else { ready(); who.talk = false; if ((hold -= dt) <= 0) finish('late'); }
      },
    };
    return v;
  })();
  const say = (line, o) => voice.say(line, o);
  const mutter = (line, o) => voice.asking ? Promise.resolve('cut') : voice.say(line, o);                 // never talks over his own question
  /* during a game, a remark only comes out if there's a gap for it, or if it matters more than what he's saying */
  let lastSaid = { at: -9, level: 0 };
  function remark(line, level = 1) {
    if (voice.asking) return false;
    const since = U.clock - lastSaid.at;
    if (voice.open && !(level > lastSaid.level && since > 1.2) && level < 3) return false;
    if (since < 1.2 && level < 3) return false;
    if (typeof line === 'function') line = line();                                                         // only picked once it's sure to be said, so none is used up in silence
    lastSaid = { at: U.clock, level };
    voice.say(line, { hold: 1 + line.length * .022 });
    return true;
  }

  /* ------------------------------------------------------------------ his tongue */

  /* o.chase: something that moves, to follow. o.find: anything he might hit on the way. o.got: what happens when he hits it
     o.none: what happens when he hits nothing. o.back: when it's back in his mouth. load: what is stuck to it, a function that draws it */
  const tongue = { on: false };
  function lick(x, y, o = {}) {
    if (tongue.on) return false;
    const m = mouthOf(gunn);
    Object.assign(tongue, { on: true, phase: 'out', tx: x, ty: y, d: 0, speed: o.speed || 460, hold: 0, x: m.x, y: m.y, load: null, o });
    gunn.open = true; snd.flick(); return true;
  }
  function tickTongue(dt) {
    const t = tongue; if (!t.on) return;
    const o = t.o, m = mouthOf(gunn);
    if (t.phase === 'out' && o.chase) { const p = o.chase(); if (p) { t.tx = p.x; t.ty = p.y; } }
    const l = hyp(t.tx - m.x, t.ty - m.y) || 1, ux = (t.tx - m.x) / l, uy = (t.ty - m.y) / l;
    if (t.phase === 'out') {
      const from = t.d; t.d = Math.min(l, t.d + t.speed * dt); let hit = null;
      if (o.find) for (let d = from; d <= t.d && !hit; d += 2) { hit = o.find(m.x + ux * d, m.y + uy * d); if (hit) t.d = d; }
      if (hit || t.d >= l) { t.phase = 'hold'; t.hold = .06; t.x = m.x + ux * t.d; t.y = m.y + uy * t.d; if (hit || !o.find) t.load = (o.got && o.got(hit, t.x, t.y)) || null; else if (o.none) t.load = o.none(t.x, t.y) || null; }
    } else if (t.phase === 'hold') { if ((t.hold -= dt) <= 0) t.phase = 'back'; } else {
      t.d -= t.speed * 1.15 * dt;
      if (t.d <= 0) { t.on = false; gunn.open = false; if (t.load) gunn.gulp = .5; if (o.back) o.back(); return; }
    }
    t.x = m.x + ux * Math.max(0, t.d); t.y = m.y + uy * Math.max(0, t.d);
  }
  const stopTongue = () => { tongue.on = false; gunn.open = false; };
  function drawTongue(c) {
    const t = tongue; if (!t.on) return;
    const m = mouthOf(gunn), n = Math.max(1, Math.ceil(hyp(t.x - m.x, t.y - m.y)));
    const line = (k, r, o) => { c.fillStyle = PAL[k]; for (let i = 0; i <= n; i++) c.fillRect(Math.round(lerp(m.x, t.x, i / n)) - r + o, Math.round(lerp(m.y, t.y, i / n)) - r + o, r * 2 + 1 - (r === 1 ? 1 : 0), r * 2 + 1 - (r === 1 ? 1 : 0)); };
    line('u', 1, 0); line('t', 1, 0); line('p', 0, -1);
    const x = Math.round(t.x), y = Math.round(t.y);
    c.fillStyle = PAL.u; c.fillRect(x - 3, y - 2, 7, 5); c.fillRect(x - 2, y - 3, 5, 7);
    c.fillStyle = PAL.t; c.fillRect(x - 2, y - 1, 5, 3); c.fillRect(x - 1, y - 2, 3, 5);
    c.fillStyle = PAL.p; c.fillRect(x - 1, y - 1, 2, 1);
    if (t.load && t.phase !== 'out') t.load(c, x, y);
  }

  /* the same drawing with a thin edge of paper left round it, so dark things show up on a dark sky or on the water */
  const cut = new Map();
  function paperEdge(key, g) {
    if (cut.has(key)) return cut.get(key);
    const e = make('canvas'), c = e.getContext('2d'); e.width = g.width + 2; e.height = g.height + 2;
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) if (x === 1 || y === 1) c.drawImage(g, x, y);
    c.globalCompositeOperation = 'source-in'; c.fillStyle = '#f3ecdc'; c.fillRect(0, 0, e.width, e.height); c.globalCompositeOperation = 'source-over'; c.drawImage(g, 1, 1);
    cut.set(key, e); return e;
  }
  function drawBug(c, b, frame) {
    const k = BUGS[b.kind], f = frame === undefined ? Math.floor(U.clock * 11) % 2 : frame, key = b.kind + f + (b.dir < 0 ? '<' : '');
    c.drawImage(paperEdge('bug' + key, sprite(b.kind + f, k.f[f], b.dir < 0)), Math.round(b.x - k.w / 2) - 1, Math.round(b.y - k.h / 2) - 1);
  }

  /* ------------------------------------------------------------------ splats. gold, small, gone in three seconds */

  /* born and dies say when each cell appears and goes, in seconds */
  function splatShape(r, grow, hold, fade) {
    const E = Math.ceil(r * 1.7) + 3, drop = Math.ceil(r * .8), w = E * 2 + 1, h = E * 2 + 1 + drop, far = r * 1.7;
    const born = new Float32Array(w * h).fill(1e9), dies = new Float32Array(w * h);
    const disc = (x0, y0, q, late) => {
      for (let y = Math.floor(y0 - q); y <= y0 + q; y++) for (let x = Math.floor(x0 - q); x <= x0 + q; x++) {
        if (hyp(x - x0, y - y0) > q || x < 1 || y < 1 || x > w - 2 || y > h - 2) continue;
        const t = late === undefined ? hyp(x - E, y - E) / far * grow : late; if (t < born[y * w + x]) born[y * w + x] = t;
      }
    };
    const f = Array.from({ length: 4 }, () => rand(0, 7)), ends = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const d = hyp(x - E, y - E), th = Math.atan2(y - E, x - E);
      if (d <= r * (.72 + .1 * Math.sin(3 * th + f[0]) + .08 * Math.sin(5 * th + f[1]) + .04 * Math.sin(9 * th + f[2]))) born[y * w + x] = d / far * grow;
    }
    for (let x = 0; x < w; x++) { let y = E; while (y < h - 3 && born[(y + 1) * w + x] < 1e8) y++; ends[x] = y; }                 // the lower edge, for the drips
    const n = 7 + Math.floor(rand(0, 4)), turn = rand(0, TAU);
    for (let k = 0; k < n; k++) {
      const th = turn + (k + rand(-.35, .35)) / n * TAU, len = r * rand(.95, 1.35), cx = Math.cos(th), cy = Math.sin(th);
      if (Math.random() < .7) for (let t = .5; t <= 1; t += .5 / r) disc(E + cx * len * t, E + cy * len * t, Math.max(.6, r * .12 * (1.6 - 1.3 * t)));
      disc(E + cx * len, E + cy * len, Math.max(.8, r * rand(.08, .15)));
      if (Math.random() < .5) disc(E + cx * (len + r * .25), E + cy * (len + r * .25), .6);
    }
    for (let k = 0, m = r < 8 ? 1 : 2 + Math.floor(rand(0, 2)); k < m; k++) {
      const x0 = Math.round(E + rand(-.45, .45) * r), len = rand(.3, 1) * drop, y0 = ends[x0] - 1;
      for (let i = 0; i <= len; i++) disc(x0, y0 + i, i > len - 1 ? 1.1 : .6, grow + .1 + (i / len) ** 1.9 * 1.3);
    }
    const g = 3, gw = Math.ceil(w / g) + 2, lump = Array.from({ length: gw * (Math.ceil(h / g) + 2) }, Math.random);              // it goes in patches
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) dies[y * w + x] = hold + fade * (.6 * (1 - Math.min(1, hyp(x - E, y - E) / far)) + .4 * lump[Math.floor(y / g) * gw + Math.floor(x / g)]);
    return { w, h, E, born, dies, settled: grow + 1.6, hold, end: hold + fade };
  }
  const splats = []; let gooOld = false;
  const RGB = k => PAL[k].match(/\w\w/g).map(h => parseInt(h, 16)), GOO = { top: RGB('q'), mid: RGB('y'), low: RGB('o'), bit: RGB('k') };
  function splat(x, y, r = 10, hold = 2.6) {
    const cv = make('canvas'), sh = splatShape(Math.round(r), CALM ? .01 : .09, hold, CALM ? .3 : .7);
    cv.width = sh.w; cv.height = sh.h; splats.push({ sh, cv, x: Math.round(x), y: Math.round(y), t: 0, drawn: -1 }); if (splats.length > 14) splats.shift();
    burst(x, y, 10, ['y', 'o', 'q', 'k'], 15); snd.splat();
  }
  function tickSplats(dt) {
    for (let i = splats.length - 1; i >= 0; i--) {
      const s = splats[i], { w, h, born, dies, settled, hold, end } = s.sh; s.t += dt;
      if (s.t >= end) { splats.splice(i, 1); gooOld = true; continue; }
      const step = Math.floor(s.t * 24); if (step === s.drawn || (s.still && s.t < hold)) continue;
      s.drawn = step; s.still = s.t > settled; gooOld = true;
      const g = s.cv.getContext('2d'), px = g.createImageData(w, h), d = px.data, on = k => s.t >= born[k] && s.t < dies[k];
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const k = y * w + x; if (!on(k)) continue;
        const c = (k * 7919) % 97 === 0 ? GOO.bit : !on(k - w) ? GOO.top : !on(k + w) || !on(k + 1) ? GOO.low : GOO.mid;
        d[k * 4] = c[0]; d[k * 4 + 1] = c[1]; d[k * 4 + 2] = c[2]; d[k * 4 + 3] = 255;
      }
      g.putImageData(px, 0, 0);
    }
    if (gooOld) { gooOld = false; gctx.clearRect(0, 0, U.C, U.R); splats.forEach(s => gctx.drawImage(s.cv, s.x - s.sh.E, s.y - s.sh.E)); }
  }
  const clearSplats = () => { splats.length = 0; gooOld = true; };

  /* bits that fly off */
  const bits = [];
  function burst(x, y, n, cols, up = 0, o = {}) {
    if (CALM) return;
    const { low = 15, high = 60, life = 1 } = o;
    for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(low, high); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, c: cols[i % cols.length], life: rand(.2, .5) * life }); }
  }
  function tickBits(dt) { for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 190 * dt; if ((b.life -= dt) <= 0) bits.splice(i, 1); } }

  /* ------------------------------------------------------------------ fractions. all of this arithmetic is correct */

  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a < 0n ? -a : a; };
  const fr = (n, d) => { n = BigInt(n); d = BigInt(d); const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; };
  const plus = (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d), less = (a, b) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
  const enough = (a, b) => a.n * b.d >= b.n * a.d;
  const num = f => Number(f.n) / Number(f.d);
  const frText = f => { const w = f.n / f.d, n = f.n % f.d; return !n ? `${w}` : w ? `${w} ${n}/${f.d}` : `${n}/${f.d}`; };
  const stack = (n, d) => `<span class="fr"><span class="st"><u>${n}</u><u>${d}</u></span></span>`;
  const frHTML = f => { const w = f.n / f.d, n = f.n % f.d; return `<span class="fr">${w || !n ? `<span>${w}</span>` : ''}${n ? `<span class="st"><u>${n}</u><u>${f.d}</u></span>` : ''}</span>`; };
  const WORTH = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 6], [5, 6], [2, 7], [3, 7], [3, 8], [5, 8], [2, 9], [4, 9], [3, 11], [5, 12], [4, 13]];
  const aWorth = () => fr(...bag('worth', WORTH));
  /* one purse, for every game and the shop */
  const purse = {
    lie: null,                                                             // for when he says you have something else
    get now() { return fr(...mem.purse); },
    set(f) { mem.purse = [String(f.n), String(f.d)]; this.lie = null; remember(); showHud(); },
    add(f) { this.set(plus(this.now, f)); }, can(f) { return enough(this.now, f); }, take(f) { this.set(less(this.now, f)); },
  };
  /* "+ 2/7", floating up from where you earned it. in cells */
  const pops = [];
  function pay(f, x, y, sign = '+') {
    if (sign === '+') purse.add(f); else purse.take(f);
    const el = make('div', 'pop'); el.innerHTML = sign + ' ' + frHTML(f); sky.append(el); pops.push({ el, t: 0, y: Math.max(y, 20) });
    el.style.left = clamp(X(x), 50, U.W - 60) + 'px'; el.style.top = Y(Math.max(y, 20)) + 'px';
  }
  function tickPops(dt) { for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > 1.1) { p.el.remove(); pops.splice(i, 1); } else p.el.style.top = Y(p.y - p.t * 11) + 'px'; } }

  /* a drawing out of icons.js, for the page. o.edge: a thin edge of paper round it, so it shows up on the water. o.flat: one colour for all of it, for things that aren't in season */
  function icon(id, o = {}) {
    let g = gridToCanvas(ICONS[id] || HOUSE[id]);
    if (o.flat) { const c = g.getContext('2d'); c.globalCompositeOperation = 'source-in'; c.fillStyle = o.flat; c.fillRect(0, 0, g.width, g.height); }
    if (o.edge) { const e = paperEdge('icon-' + id, g); g = make('canvas'); g.width = e.width; g.height = e.height; g.getContext('2d').drawImage(e, 0, 0); }
    g.className = 'icon'; g.style.width = `calc(var(--p) * ${g.width})`; g.setAttribute('aria-hidden', 'true'); return g;
  }

  /* ------------------------------------------------------------------ what's in front of the pond: nothing, a sheet of paper, or the shop */

  /* paper comes down from the top. the shop comes up out of the water. both stop where the water starts, so he's always in front of them */
  const MOVES = { sheet: [{ transform: 'translateY(-102%)' }, { transform: 'none' }], shop: [{ transform: 'translateY(102%)' }, { transform: 'none' }], menu: [{ opacity: 0 }, { opacity: 1 }] };
  let kind = '', sliding = false;
  const onPaper = yes => { bar.classList.toggle('on-paper', yes); };
  const slide = (frames, secs, easing) => CALM || document.hidden ? Promise.resolve() : page.animate(frames, { duration: secs * 1000 / (U.rate * U.rush), easing, fill: 'both' }).finished.then(a => { a.cancel(); }, () => {});
  function openPage(cls) {
    const fresh = page.hidden || page.className !== cls; U.place.names = null;
    page.className = cls; page.innerHTML = ''; page.hidden = false; page.scrollTop = 0; kind = /menu/.test(cls) ? 'menu' : /shop/.test(cls) ? 'shop' : 'sheet'; sliding = fresh && kind === 'sheet'; fitPage();
    if (fresh && kind !== 'menu') { snd.paper(); slide(MOVES[kind], kind === 'shop' ? .5 : .42, 'cubic-bezier(.2,.75,.25,1)').then(() => { sliding = false; if (page.hasAttribute('data-whole') && !page.hidden) onPaper(true); }); }
    return page;
  }
  async function closePage() {
    if (page.hidden) return;
    const was = page.firstChild; page.inert = true; U.place.names = null; onPaper(false);
    await slide(MOVES[kind].slice().reverse(), kind === 'menu' ? .14 : .26, 'cubic-bezier(.6,0,.9,.5)');
    page.inert = false; if (page.firstChild !== was) return;                 // somebody has put something else there already
    page.hidden = true; page.innerHTML = ''; page.className = ''; kind = '';
  }
  function eatPage() {
    if (page.hidden) return Promise.resolve();
    return new Promise(res => {
      const done = () => { page.hidden = true; page.innerHTML = ''; page.className = ''; page.style.transformOrigin = ''; kind = ''; res(); };
      if (CALM) { feel(gunn, 'munch', 1.2); return done(); }
      stopTongue(); page.inert = true; onPaper(false); let a = null;
      lick(U.C / 2, cellY(page.offsetTop + page.offsetHeight * .5), { speed: 620,
        got() { const m = mouthOf(gunn); page.style.transformOrigin = `${X(m.x) - page.offsetLeft}px ${Y(m.y) - page.offsetTop}px`; a = page.animate([{ transform: 'none' }, { transform: 'scale(.02)' }], { duration: 300 / (U.rate * U.rush), easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'both' }); return null; },
        back() { gunn.gulp = .9; snd.splat(); if (a) a.cancel(); page.inert = false; done(); } });
    });
  }
  /* a sheet of paper hangs under the words at the top. if it's as wide as the window it goes all the way up instead, and the words are on it. the other two are always behind them */
  function fitPage() {
    const whole = kind === 'sheet' && page.offsetWidth > U.W - 40, top = kind === 'sheet' && !whole ? bar.offsetHeight : 0; page.style.top = top + 'px'; page.toggleAttribute('data-whole', whole); if (!whole) onPaper(false); else if (!sliding) onPaper(true);
    page.style.height = (kind === 'menu' ? U.H : Y(brim()) - top) + 'px'; page.style.setProperty('--him', (U.pond.swim ? 6 : 22) * U.P + 'px');
  }

  /* the words along the top: the manager on the left, and the ways out on the right.
     and two numbers on the water: what you have, and how it's going. right() gives [label, html] */
  let hudIs = null, written = [];
  /* if there isn't room for his words and the numbers, the numbers go away until he's finished */
  function hush(b) { ['.left', '.right'].forEach((q, i) => { const p = $(q, counts), w = written.find(w => w.p === p); p.classList.toggle('shh', !!(b && w && b[0] < w[2] && b[2] > w[0] && b[1] < w[3] && b[3] > w[1])); }); }
  function hud(o) { hudIs = o; ways.innerHTML = ''; bar.classList.toggle('still', !!o); counts.hidden = !o || !!o.bare; if (!o) return;
    const add = (t, fn, cls = '') => { const b = make('button', 'lnk ' + cls, t); b.type = 'button'; b.onclick = fn; ways.append(b); return b; };
    o.sound = add('', () => { snd.turn(!snd.on); showHud(); }, 'sound'); (o.more || []).forEach(m => add(...m)); if (o.stop) add(o.stopText || 'stop', o.stop, 'stop'); showHud();
  }
  function showHud() {
    if (!hudIs) return;
    hudIs.sound.textContent = snd.on ? 'sound: on' : 'sound: off';
    if (hudIs.bare) return;
    $('.left span', counts).innerHTML = frHTML(purse.lie || purse.now);
    const r = hudIs.right && hudIs.right(); $('.right', counts).hidden = !r; if (r) { $('.right small', counts).textContent = r[0]; $('.right span', counts).innerHTML = r[1]; }
    measure();
  }
  /* where the writing is, so that nothing else gets in the way of it */
  function measure() { written = counts.hidden ? [] : ['.left', '.right:not([hidden])'].map(q => $(q, counts)).filter(Boolean).map(e => { const r = e.getBoundingClientRect(); return Object.assign([cellX(r.left) - 2, cellY(r.top) - 1, cellX(r.right) + 2, cellY(r.bottom) + 1], { p: e }); }); }
  /* all of the lettering is sent for at the start, and gunn waits a moment for his before he says hello (frog.js).
     when it arrives the words change size but the window hasn't, so only what's written is measured again */
  U.lettered = !document.fonts;
  if (document.fonts) {
    document.fonts.load("32px 'Jersey 10'").then(f => { U.lettered = f.length > 0; }, () => {}); ['700 18px Biotrip', '18px Biotrip', '40px Blinko'].forEach(f => document.fonts.load(f, 'a1').catch(() => {}));
    document.fonts.addEventListener('loadingdone', () => { if (!U.C) return; measure(); const m = U.modes[U.mode]; if (m && m.fonts) m.size(); });
  }
  const writing = () => written.concat(voice.open && voice.box ? [voice.box] : []);

  return Object.assign(U, {
    $, make, rand, clamp, lerp, hyp, TAU, CALM, TOUCH, Q, sky, stage, ctx, page, bar, bag, next, shuffle, ease, tween,
    mem, remember, pretend, today, X, Y, cellX, cellY, size, small, GROUND, ground, talk, seat, brim, wait, until, tickWaits, snd,
    gunn, feel, mouthOf, wearing, has, headroom, stand, corner, middle, onPad, inWater, spot, sit, bob, DIP, hopTo, tickGunn, drawGunn, puff, puffs, tickPuffs, drawPuffs,
    fill, voice, say, mutter, remark, tongue, lick, tickTongue, drawTongue, stopTongue, paperEdge, drawBug,
    splat, tickSplats, clearSplats, bits, burst, tickBits,
    fr, plus, less, enough, num, frText, frHTML, stack, aWorth, purse, pay, tickPops, icon, toKeys, openPage, closePage, eatPage, fitPage, hud, showHud, writing,
  });
})();
