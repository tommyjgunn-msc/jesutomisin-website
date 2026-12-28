/* "who's smarter than a frog ?": the names on the water, and the four games. All of them pay in fractions.
   None of them has an end. They get harder for as long as you keep going, until you lose, or until gunn decides that he's closed. */
U.games = (() => {
  'use strict';
  const { $, make, rand, clamp, lerp, hyp, CALM, TOUCH, bag, next, shuffle, mem, remember, wait, until, tween, ease, snd, gunn, feel, fill, voice, say, mutter, remark, tongue, lick, splat, burst, pond, place, seat, brim, X, Y, cellX, cellY, sky, page, frText, frHTML, fr, stack, aWorth, purse, pay, hud, showHud, toKeys } = U, L = LINES, ASKS = U.asks;
  const gone = my => my !== U.run;

  /* ------------------------------------------------------------------ getting in, getting out, and keeping score */

  /* every screen starts here. it hands back a number, and once somebody else has started a screen the old one stops */
  function enter(mode) { const my = ++U.run; U.mode = mode; voice.hush(); U.stopTongue(); U.clearSplats(); sky.classList.remove('aiming'); soak(0); return my; }
  /* puts away whatever is in front of the pond, and gets him where he needs to be: on his pad, or in the water */
  async function clear(my, swim) { await U.closePage(); if (gone(my)) return false; await place.dive(swim); return !gone(my); }

  async function start(game) {
    const my = enter('menu'); snd.start(); hud(null); await U.closePage(); if (gone(my)) return;
    if (game) { await place.fill(); return gone(my) ? 0 : GAMES[game](); }
    const list = names(); hudMenu();
    await place.fill(side => { if (!gone(my)) list.up(side); }); if (gone(my)) return;
    list.up(-1); list.up(1); list.title(); idle = 0; toKeys(list.ul); say(L.welcome);
  }
  const tally = () => ['you / gunn', stack(mem.tally.you, mem.tally.him)];
  const count = who => { if (who === 'same') return; mem.tally[who]++; remember(); };

  /* who was smarter, and what now ? */
  async function finish(my, id, who, line, extra) {
    sky.classList.remove('aiming'); hud({ stop: () => menu(), stopText: L.back, right: tally });
    count(who); if (who !== 'same') { mem.won[id] = who; remember(); showHud(); }
    if (line) { await say(line); if (gone(my)) return; }
    const all = Object.keys(L.games).every(k => mem.won[k] === 'you'), verdict = all && !mem.crowned ? L.verdict : who === 'you' ? bag('youWin', L.youWin) : who === 'him' ? bag('heWins', L.heWins) : L.nobodyWins;
    if (all) { mem.crowned = true; remember(); }
    const picks = extra ? [extra, L.again, L.another] : [L.again, L.another, L.shop[0]];
    const a = await say(verdict, { picks, hold: 1e6 }); if (gone(my)) return;
    const what = picks[a];
    if (extra && what === extra) { U.pitch.opened(extra.s, 'story'); await wait(3); return gone(my) ? 0 : menu(); }
    if (what === L.again) return GAMES[id](true);
    const parting = what === L.shop[0] ? await U.shop.visit() : ''; if (!gone(my)) menu(false, parting);
  }

  /* ------------------------------------------------------------------ closing time. he picks how long you can play for, and he doesn't tell you.
     ?shut=10 makes it ten seconds */

  const shut = { t: 0, at: 0 }, ASKED = parseFloat(U.Q.get('shut'));
  const opening = () => { shut.t = 0; shut.at = ASKED > 0 ? ASKED : rand(75, 300); };
  const tired = () => shut.t > shut.at;
  const minutes = () => { const n = Math.round(shut.t / 60); return n < 2 ? 'a whole minute' : `${ASKS.NUMBERS[n]} minutes`; };
  /* he eats the paper, if there's any paper. then you go to the shop, and he has something for you to read */
  async function closing(my, id, who) {
    sky.classList.remove('aiming'); hud({ stop: () => menu(), stopText: L.back, right: tally }); voice.hush();
    count(who); if (who !== 'same') { mem.won[id] = who; remember(); showHud(); }
    await until(() => !tongue.on); if (gone(my)) return;
    await U.eatPage(); if (gone(my)) return;
    await place.dive(false); if (gone(my)) return;
    const C = L.closing, own = who === 'same' ? [] : C[who], line = own.length && Math.random() < .5 ? bag('shut' + who, own) : bag('shut', C.any);
    await say(fill(line, { n: minutes() }), { hold: 1.7 }); if (gone(my)) return;
    const parting = await U.shop.visit('you', true); if (!gone(my)) menu(false, parting);
  }

  /* ------------------------------------------------------------------ the names of the games, standing on the water */

  let idle = 0, standing = [];
  function names() {
    const box = U.openPage('menu'), h2 = make('h2', 'unprinted', L.title), ul = make('ul', 'names');
    standing = Object.entries(L.games).map(([id, g]) => {
      const li = make('li'), b = make('button', '', g.name); b.type = 'button'; b.onclick = () => { snd.good(); GAMES[id](); }; b.inert = true; li.style.visibility = 'hidden'; li.append(b); ul.append(li);
      return { id, li, b, on: 0, side: 0, name: g.name };
    });
    box.append(h2, ul); lay();
    return {
      ul, title() { h2.classList.replace('unprinted', 'printed'); },
      up(side) { standing.filter(n => !n.on && n.side === side).forEach((n, i) => { n.on = U.clock + i * .14 + .001; wait(i * .14).then(() => { if (!n.li.isConnected) return; n.li.style.visibility = ''; n.li.classList.add('up'); n.b.inert = false; snd.tone(300, 520, .12, .03, 'sine'); wait(.5).then(() => { n.li.classList.replace('up', 'settled'); }); }); }); },
    };
  }
  /* far away and small, or close and big: [across, down, size]. down is how far it is from the bank to his pad */
  function lay() {
    const { W, C, P } = U, hz = place.horizon(), deep = seat() - hz, m = place.moon(), h2 = $('h2', page), low = W >= 620;
    const f = low ? clamp(W * .031, 23, 60) : clamp(W * .06, 17, 32) - (W < 350 ? 2 : 0), edge = low ? 40 : 16, at = low ? { quiz: [.31, .3, .8], words: [.69, .3, .8], fractions: [.17, .68, 1.12], cross: [.83, .68, 1.12] } : { quiz: [.37, .27, .92], fractions: [.6, .5, 1.02], words: [.18, .82, .98], cross: [.83, .82, .98] };
    standing.forEach(n => {
      const [x, y, s] = at[n.id], row = Math.round(hz + deep * y), px = Math.round(f * s); n.side = x < .5 ? -1 : 1; if (!low && n.id === 'fractions') n.side = 1;
      n.y = row; n.px = px; n.b.style.fontSize = px + 'px'; mirror(n); const wide = n.w / 2 + edge / P; n.x = Math.round(clamp(C * x, wide, C - wide)); Object.assign(n.li.style, { left: X(n.x) + 'px', top: Y(row) - n.li.offsetHeight + 'px' });
    });
    const top = 62, room = Math.max(30, Y(m.y - m.r) - top - 8), lines = low ? 1 : 2, size = Math.min(low ? W * .06 : W * .118, room * .86 / lines); h2.style.fontSize = size + 'px'; h2.style.top = top + (room - h2.offsetHeight) / 2 + 'px';
    place.names = standing.flatMap(n => [[n.x - n.w / 2 - 3, n.y - n.px / P - 5, n.x + n.w / 2 + 3, n.y + n.h * .85 + 1]]);
  }
  /* a name again, in big pixels, for the water to break up */
  function mirror(n) {
    const { P } = U, big = make('canvas'), g = big.getContext('2d'), font = `400 ${n.px}px ${getComputedStyle(n.b).fontFamily}`; g.font = font;
    n.w = Math.ceil(g.measureText(n.name).width / P) + 2; n.h = Math.ceil(n.px * 1.1 / P); big.width = n.w * P; big.height = n.h * P; g.font = font; g.fillStyle = '#000'; g.textAlign = 'center'; g.fillText(n.name, big.width / 2, n.px * .88);
    const d = g.getImageData(0, 0, big.width, big.height).data; n.rows = [];
    for (let y = 0; y < n.h; y++) { const run = []; for (let x = 0; x < n.w; x++) { let a = 0; for (let j = 0; j < P; j++) for (let i = 0; i < P; i++) a += d[((y * P + j) * big.width + x * P + i) * 4 + 3]; if (a / (P * P) > 84) { const l = run[run.length - 1]; if (l && l[0] + l[1] === x) l[1]++; else run.push([x, 1]); } } n.rows.push(run); }
  }
  function hudMenu() { hud({ bare: true, stop: () => U.goHome().then(there => { if (there) say(L.stopped); }), stopText: L.leave, more: [[L.shop, async () => { const now = U.run, parting = await U.shop.visit(); if (!gone(now)) menu(false, parting); }]] }); }
  async function menu(first, parting) {
    const my = enter('menu'); hudMenu(); if (!await clear(my, false)) return;
    const list = names(); list.up(-1); list.up(1); list.title(); idle = 0; toKeys(list.ul);
    say(parting || (first ? L.welcome : next('another', L.pickAnother)));
  }
  U.modes.menu = {
    tick(dt) { if (voice.open || U.pitch.busy || page.hidden || pond.moving) { idle = Math.min(idle, 2); return; } if ((idle += dt) > 8) { idle = 0; U.pitch.due() ? U.pitch.money() : U.pitch.go(); } },
    fonts: true, size() { if (!page.hidden) lay(); },
    /* what the water does with them */
    behind(c) {
      if (page.hidden) return; const s = place.now, t = CALM ? 0 : U.clock;
      standing.forEach((n, i) => {
        if (!n.on || !n.rows) return; const up = clamp((U.clock - n.on) / .5, 0, 1), left = n.x - Math.round(n.w / 2), tall = Math.round(n.h * .86 * up);
        for (let j = 0; j < tall; j++) {
          const row = n.rows[n.h - 1 - Math.floor(j / .86 / up)]; if (!row || place.hash(j * 7 + i * 31 + Math.floor(t * 1.7 + j * .7)) < j / tall * .34) continue;
          const dx = Math.round(Math.sin(j * .8 + t * 1.8 + i * 2) * (.3 + j * .1)); c.fillStyle = j < tall * .5 ? PAL.T : PAL.L; row.forEach(([x, w]) => c.fillRect(left + x + dx, n.y + 1 + j, w, 1));
        }
      });
    },
  };

  /* ------------------------------------------------------------------ the pond comes up through the paper. how: 0 is dry, 1 is over the top of it */

  let wet = 0; const soak = px => { wet = px; page.style.setProperty('--soak', px + 'px'); };
  const under = (el, line) => { const r = el.getBoundingClientRect(), is = wet > 0 && r.top + r.height / 2 > line; el.classList.toggle('under', is); return is; };

  /* ------------------------------------------------------------------ 1. vulgar fractions. the bugs he owes money are carrying his things away */

  const F = L.fractions;
  /* speed: cells a second. grab: how long it sits there before it lifts the thing. wild: how much it swerves */
  const wave = i => ({ i, n: 6 + 4 * i, left: 6 + 4 * i, next: i ? .5 : 1.8, gap: Math.max(.45, 2.4 * .74 ** i), speed: Math.min(19, 12 + 1.7 * i), grab: Math.max(1.1, 2.8 * .87 ** i), wild: Math.min(2.4, 1 + .3 * Math.max(0, i - 1)), twos: i > 2, aunty: i > 2 ? .5 : 0, kinds: ['ant', 'fly', 'moth', 'beetle'].slice(0, clamp(i + 2, 2, 4)) });
  const G = { bugs: [], things: [], wave: null, aunty: null };
  const FLOOR = ['chair', 'tv', 'fan', 'gen'], WALL = ['photo', 'clock', 'calendar', 'certificate'];
  const kept = () => G.things.filter(t => t.state !== 'gone').length;
  const half = () => Math.min(U.C - 4, 158) / 2;
  const line = x => -61 + 6 * (1 - (x / half()) ** 2);                     // the string his pictures hang on. it sags

  function layRoom() {
    const h = half(), mid = Math.round(U.C / 2), xs = [-(h - 11), -Math.max(34, h * .53), Math.max(34, h * .53), h - 11];
    G.things.forEach(t => {
      const k = FLOOR.indexOf(t.id), j = WALL.indexOf(t.id);
      if (k >= 0) { t.x = Math.round(mid + xs[k]); t.up = Math.round(-t.h / 2) + 1; } else { const x = [-.74, -.27, .25, .74][j] * h; t.x = Math.round(mid + x); t.up = Math.round(line(x) + t.h / 2) + 2; }
      t.floor = k >= 0; t.k = k;
    });
  }
  const homeOf = t => ({ x: t.x, y: seat() + t.up + (t.floor ? sway(t.k) : 0) });
  const sway = i => CALM ? 0 : Math.round(Math.sin(U.clock * 1.3 + i * 1.9) * .8);
  const still = () => !tongue.on && G.things.every(t => t.state === 'home' || t.state === 'gone');

  async function fractions(again) {
    const my = enter('fractions'); Object.assign(G, { bugs: [], things: [], wave: null, aunty: null, hits: 0, misses: 0, streak: 0, missed: 0, idle: 0, spam: 0, seen: false });
    if (!await clear(my, false)) return;
    G.things = FLOOR.concat(WALL).map(id => ({ id, g: sprite('own-' + id, HOUSE[id]), w: HOUSE[id][0].length, h: HOUSE[id].length, state: 'away', dx: 0, dy: 0 }));
    layRoom(); room(); sky.classList.add('aiming'); opening();
    for (const t of G.things) { t.state = 'drop'; t.dy = -34; await wait(CALM ? 0 : .09); if (gone(my)) return; }
    if (!again && !mem.won.fractions) { const a = await say(F.intro[0], { hold: 1.4 }); if (gone(my)) return; if (a !== 'cut') say(fill(F.intro[1]), { hold: 3.4 }); } else say(F.introAgain, { hold: 2 });
    for (let i = 0; ; i++) {
      G.wave = wave(i); G.idle = 0;
      if (i) say(i <= F.more.length ? F.more[i - 1] : bag('more', F.more), { hold: 1.4 });
      await until(() => gone(my) || !kept() || tired() || (G.wave && !G.wave.left && !G.bugs.length && !G.aunty && still())); if (gone(my)) return;
      G.wave = null; sky.classList.remove('aiming');
      if (!kept()) break;
      if (tired()) {                                                        // they go home as well. they were only doing their job
        G.bugs.forEach(b => { if (b.state === 'out') b.t.state = 'drop'; Object.assign(b, { state: 'flee', sx: b.x, sy: b.y, ex: b.x < U.C / 2 ? -20 : U.C + 20, ey: b.y - 40, p: 0, dur: .9 }); });
        await until(() => gone(my) || (!G.bugs.length && still())); if (gone(my)) return;
        return closing(my, 'fractions', kept() >= 5 ? 'you' : 'him');
      }
      /* a break. he always wants something */
      await wait(.6); if (gone(my)) return;
      const lost = G.things.filter(t => t.state === 'gone');
      if (lost.length && i) { const t = lost[Math.floor(Math.random() * lost.length)]; Object.assign(t, { state: 'drop', dx: 0, dy: -60, wanted: false }); showHud(); await say(fill(F.cousin, { thing: F.things[t.id] })); } else await say(next('round', F.round));
      if (gone(my)) return;
      if (i % 3 === 1) {
        await say(F.toShop, { hold: .9 }); if (gone(my)) return;
        const parting = await U.shop.visit('frog'); if (gone(my)) return; if (parting) await say(parting);
      } else await (U.pitch.due() ? U.pitch.money() : U.pitch.go());
      if (gone(my)) return; room(); sky.classList.add('aiming');
    }
    G.bugs = []; await until(() => !tongue.on); await wait(.7); if (gone(my)) return;
    const k = kept(), n = G.things.length, how = k === n ? 'all' : k >= 6 ? 'most' : k >= 4 ? 'some' : k ? 'few' : 'none';
    finish(my, 'fractions', k >= 5 ? 'you' : 'him', fill(F.end[how], { kept: k, all: n }));
  }
  const room = () => hud({ stop: () => menu(), stopText: L.stop, right: () => [F.label, stack(kept(), G.things.length)] });

  function spawn(w) {
    const free = G.things.filter(t => t.state === 'home' && !t.wanted); if (!free.length) return false;
    const t = free[Math.floor(Math.random() * free.length)], to = homeOf(t), { C } = U, side = Math.random(), roof = seat(), sky = 14;
    const [sx, sy] = side < .5 ? [rand(.05, .95) * C, 6] : side < .75 ? [-12, rand(sky, roof * .5)] : [C + 12, rand(sky, roof * .5)];
    t.wanted = true;
    G.bugs.push({ kind: bag('gk' + w.kinds.length, w.kinds), worth: aWorth(), t, state: 'in', sx, sy, x: sx, y: sy, p: 0, dur: hyp(to.x - sx, to.y - sy) / (w.speed * clamp(C / 300, .62, 1.1)), wob: rand(6, 12) * w.wild, turns: rand(2, 4) * (w.wild > 1.5 ? 1.5 : 1), ph: rand(0, 7), dir: to.x < sx ? -1 : 1, grab: w.grab });
    return true;
  }
  U.modes.fractions = {
    grabs: true,
    aim: () => G.wave && G.bugs[0],
    size: layRoom,
    tick(dt) {
      const w = G.wave;
      G.things.forEach(t => { if (t.state === 'drop') { const d = hyp(t.dx, t.dy), s = 90 * dt; if (d <= s) { t.dx = t.dy = 0; t.state = 'home'; if (w) snd.back(); } else { t.dx -= t.dx / d * s; t.dy -= t.dy / d * s; } } });
      for (let i = G.bugs.length - 1; i >= 0; i--) { const b = G.bugs[i]; if (b.state !== 'flee') continue; b.p += dt / b.dur; b.x = lerp(b.sx, b.ex, b.p); b.y = lerp(b.sy, b.ey, b.p); b.dir = b.ex < b.sx ? -1 : 1; if (b.p >= 1) G.bugs.splice(i, 1); }
      if (!w) return;
      shut.t += dt;
      if (w.left > 0 && (w.next -= dt) <= 0) { if (spawn(w)) { w.left--; if (w.twos && w.left && Math.random() < .35 && spawn(w)) w.left--; } w.next = w.gap * rand(.7, 1.3); }
      /* aunty is only visiting */
      const a = G.aunty;
      if (!a && w.left < w.n * w.aunty) { w.aunty = 0; const from = Math.random() < .5 ? -1 : 1; G.aunty = { kind: 'aunty', friend: true, dir: -from, x: from < 0 ? -10 : U.C + 10, y0: rand(.3, .55) * seat(), t: 0, y: 0 }; if (!G.seen) { G.seen = true; say(F.aunty, { hold: 1.6 }); } }
      if (a) { a.t += dt; a.x += a.dir * 24 * clamp(U.C / 300, .6, 1.1) * dt; a.y = a.y0 + Math.sin(a.t * 2.1) * 13; if (a.x < -14 || a.x > U.C + 14) G.aunty = null; }
      for (let i = G.bugs.length - 1; i >= 0; i--) {
        const b = G.bugs[i], t = b.t, at = homeOf(t); if (b.state === 'flee') continue;
        if (b.state === 'sit') {
          b.x = at.x + (CALM ? 0 : Math.round(Math.sin(U.clock * 13)) * .8); b.y = at.y - t.h / 2 - 3; t.dx = CALM ? 0 : Math.round(Math.sin(U.clock * 16)) * .6;
          if ((b.p += dt) >= b.grab) { Object.assign(b, { state: 'out', sx: b.x, sy: b.y, ex: clamp(b.x + rand(-.4, .4) * U.C, -16, U.C + 16), ey: -24, p: 0 }); b.dur = hyp(b.ex - b.x, b.ey - b.y) / (w.speed * .9); b.dir = b.ex < b.x ? -1 : 1; t.state = 'up'; }
          continue;
        }
        b.p += dt / b.dur;
        const p = Math.min(1, b.p), tx = b.state === 'in' ? at.x : b.ex, ty = b.state === 'in' ? at.y - t.h / 2 - 3 : b.ey, dx = tx - b.sx, dy = ty - b.sy, q = hyp(dx, dy) || 1, wob = Math.sin(p * Math.PI * b.turns + b.ph) * b.wob * Math.sin(p * Math.PI) * (CALM ? .3 : 1);
        b.x = b.sx + dx * p - dy / q * wob; b.y = b.sy + dy * p + dx / q * wob;
        if (b.state === 'out') { t.dx = b.x - at.x; t.dy = b.y - at.y + t.h / 2 + 3; }
        if (p < 1) continue;
        if (b.state === 'in') { b.state = 'sit'; b.p = 0; continue; }
        G.bugs.splice(i, 1); t.state = 'gone'; snd.lost(); showHud(); remark(F.lost[t.id], 3);
      }
      /* are you even playing ? */
      G.idle += dt; if (G.bugs.length < 2) G.idle = Math.min(G.idle, 3);
      if (G.idle > 6 && remark(() => bag('idle', F.idle), 2)) G.idle = 1;
    },
    behind(c) {
      const h = Math.round(half()), mid = Math.round(U.C / 2), s = seat(), hz = place.horizon(), on = y => y > hz ? '#c9d8da' : place.now.ink;
      if (!G.things.length || pond.lift < 1) return;
      [-1, 1].forEach(m => { for (let y = s - 64; y < s + 3; y++) { c.fillStyle = on(y); c.fillRect(mid + m * h - (m > 0 ? 1 : 0), y, 2, 1); } });
      for (let x = -h + 1; x < h; x++) { const y = Math.round(s + line(x)); c.fillStyle = on(y); c.fillRect(mid + x, y, 1, 1); }
      G.things.forEach(t => {
        if (t.floor) c.drawImage(sprite('padS', PAD_SMALL, t.k > 1), t.x - 10, s - 2 + sway(t.k));
        if (t.state === 'gone' || t.state === 'away' || t.state === 'up') return;
        const at = homeOf(t), x = Math.round(at.x + t.dx - t.w / 2), y = Math.round(at.y + t.dy - t.h / 2);
        if (!t.floor && t.state === 'home') { c.fillStyle = on(y - 2); c.fillRect(Math.round(at.x), y - 2, 1, 3); }
        c.drawImage(U.paperEdge('own-' + t.id, t.g), x - 1, y - 1);
      });
    },
    front(c) {
      G.bugs.forEach(b => {
        if (b.state === 'out') c.drawImage(U.paperEdge('own-' + b.t.id, b.t.g), Math.round(b.x - b.t.w / 2) - 1, Math.round(b.y + 2)); else if (b.state === 'in') c.drawImage(U.paperEdge('case', sprite('case', CASE)), Math.round(b.x - 3) - 1, Math.round(b.y + 3));
        U.drawBug(c, b);
      });
      if (G.aunty) U.drawBug(c, G.aunty, Math.floor(U.clock * 5) % 2);
      const p = U.pointer;
      if (G.wave && p && p.mouse && p.y < seat() && p.y > 12) { const x = Math.round(p.x), y = Math.round(p.y), bars = [[-7, 0, 5, 1], [3, 0, 5, 1], [0, -7, 1, 5], [0, 3, 1, 5]]; c.fillStyle = '#f3ecdc'; bars.forEach(([a, b, w, h]) => c.fillRect(x + a - 1, y + b - 1, w + 2, h + 2)); c.fillStyle = PAL.V; bars.forEach(([a, b, w, h]) => c.fillRect(x + a, y + b, w, h)); }
    },
    down: shoot,
    poke() { if (G.wave) { G.idle = 0; feel(gunn, 'sulking', 1.2); remark(fill(F.notMe), 2); } else { gunn.squeeze = .3; feel(gunn, 'tight', .8); } },
    key(e) {
      if (!G.wave) return;
      const d = { ArrowLeft: [-7, 0], ArrowRight: [7, 0], ArrowUp: [0, -7], ArrowDown: [0, 7] }[e.key], p = U.pointer || { x: U.C / 2, y: U.R * .3 };
      if (d) { e.preventDefault(); U.pointer = { x: clamp(p.x + d[0], 2, U.C - 2), y: clamp(p.y + d[1], 14, seat() - 3), mouse: true }; }
      if (e.key === ' ' && !e.target.closest('button,a')) { e.preventDefault(); shoot(p.x, p.y); }
    },
  };
  function shoot(x, y) {
    if (!G.wave) return;
    G.idle = 0;
    if (tongue.on) { if (++G.spam === 4) { remark(F.spam, 2); G.spam = -6; } return; }
    G.spam = Math.max(0, G.spam); y = Math.min(y, seat() - 2);
    const reach = (TOUCH ? 10 : 8) + (U.has('glasses') ? 5 : 0), find = (a, b) => G.bugs.find(k => hyp(k.x - a, k.y - b) < reach) || (G.aunty && hyp(G.aunty.x - a, G.aunty.y - b) < 7 ? G.aunty : null);
    lick(x, y, { speed: mem.own.tongue ? 780 : 440, find, got: hit, none: miss });
  }
  function hit(b) {
    if (!b) return null;
    if (b.friend) {                                                         // you have eaten his aunty. it isn't free
      G.aunty = null; G.streak = 0; splat(b.x, b.y, 9, 1.3); snd.no(); const cost = aWorth(); if (purse.can(cost)) pay(cost, b.x, b.y - 13, '-'); remark(bag('aunty', F.ateAunty), 3);
      return (c, x, y) => U.drawBug(c, { kind: 'aunty', x, y: y - 1, dir: b.dir }, 0);
    }
    G.bugs.splice(G.bugs.indexOf(b), 1);
    const t = b.t, taking = b.state === 'out'; t.wanted = false; t.dx = taking ? t.dx : 0; if (taking) t.state = 'drop';
    G.hits++; G.streak++; G.missed = 0; G.spam = 0;
    splat(b.x, b.y, rand(7, 10), 1.3); pay(b.worth, b.x, b.y - 13);
    if (G.hits === 1 && !mem.won.fractions) remark(() => fill(F.firstHit, { frac: frText(b.worth) }), 3);
    else if (taking) remark(() => fill(bag('saved', F.saved), { thing: F.things[t.id] }), 2);
    else if (G.streak === 5 || (G.streak > 8 && G.streak % 6 === 0)) remark(() => next('streak', F.streak), 2);
    else if (Math.random() < .45) remark(() => bag('hit', F.hit), 1);
    return (c, x, y) => U.drawBug(c, { kind: b.kind, x, y: y - 1, dir: b.dir }, 0);
  }
  function miss(x, y) {
    const near = G.bugs.some(b => hyp(b.x - x, b.y - y) < 17), t = !near && G.things.find(t => { const at = homeOf(t); return t.state === 'home' && Math.abs(at.x - x) < t.w / 2 + 1 && Math.abs(at.y - y) < t.h / 2 + 1; });
    G.misses++; G.streak = 0; G.missed++;
    if (t) { t.state = 'drop'; t.dy = -5; remark(() => fill(bag('lick', F.lick), { thing: F.things[t.id] }), 3); }
    else if (G.missed >= 5 && G.missed % 3 === 2) remark(() => fill(next('missStreak', F.missStreak), { n: G.missed }), 3);
    else if (G.misses === 1) remark(F.miss[0], 2);
    else if (Math.random() < .55) remark(() => fill(bag('miss', F.miss)), 1);
    return null;
  }

  /* ------------------------------------------------------------------ 2. general knowledge. he always says it's a bug. from the fourth question on, the pond comes up while you're thinking */

  const K = L.quiz, N = { on: false };
  const plain = s => s.replace(/ *!$/, '');                               // so he doesn't say "up NEPA !."
  /* a list of places, for when the clock is wrong about you */
  function whichPlace(my) {
    return new Promise(res => {
      const box = make('div', 'in'), ul = make('ul', 'places');
      box.append(make('h2', '', K.placeTitle));
      Object.keys(QUESTIONS).filter(k => k !== 'animals').concat(K.nowhere).forEach(k => { const li = make('li'), b = make('button', 'lnk', k); b.onclick = () => { if (!gone(my)) res(k === K.nowhere ? 'animals' : k); }; li.append(b); ul.append(li); });
      box.append(ul); U.openPage('sheet quiz').append(box); toKeys(ul);
    });
  }
  async function quiz(again, lost) {
    const my = enter('quiz'), score = { you: 0, him: 0 }; N.on = false; hud({ stop: () => menu(), stopText: L.stop, right: () => ['you / gunn', stack(score.you, score.him)] });
    if (!await clear(my, U.H < 700)) return;                                // if there isn't much room, he gets out of the way of the questions too
    let where = U.pretend.place || mem.place;
    if (!QUESTIONS[where] && !ASKS.isCode(where)) {
      const g = lost ? '' : ASKS.guess(), a = g ? await say(fill(K.where, { place: ASKS.called(g) }), { picks: K.whereYesNo, hold: 1e6 }) : 1; if (gone(my)) return;
      if (a === 0) where = g; else { say(g || lost ? K.whereElse : K.whereUnknown, { hold: 1e6 }); where = await whichPlace(my); if (gone(my)) return; }
      mem.place = where; remember();
    }
    await say(where === 'animals' ? K.noIdea : fill(QUESTIONS[where] ? K.intro : K.introAway, { place: ASKS.called(where) }), { hold: 1.4 }); if (gone(my)) return;
    const ask = ASKS.starting(where), who = () => score.you > score.him ? 'you' : score.you < score.him ? 'him' : 'same'; opening();
    for (let i = 0; ; i++) {
      if (tired() && i) return closing(my, 'quiz', who());
      if (i === 6) { await say(K.harder, { hold: .8 }); if (gone(my)) return; }
      const q = ask(i), opts = shuffle([{ t: q.bug, bug: true, right: !q.right }].concat(q.right ? { t: q.right, right: true } : [], q.wrong.map(t => ({ t }))));
      const box = make('div', 'in'), head = make('p', 'n', fill(K.question, { n: i + 1 })), ul = make('ul', 'opts');
      if (where !== 'animals' && i < 6) { const b = make('button', 'lnk', fill(K.notThere, { place: ASKS.called(where) })); b.onclick = () => { mem.place = ''; U.pretend.place = ''; remember(); quiz(false, true); }; head.append(b); }
      const h2 = make('h2', '', q.word ? '' : q.q); if (q.word) { const at = q.q.indexOf(q.word), w = make('span', '', q.word); w.lang = q.lang; h2.append(q.q.slice(0, at), w, q.q.slice(at + q.word.length)); }
      box.append(head, h2, ul); U.openPage('sheet quiz').append(box);
      let locked = false;
      const lock = () => { if (locked || gone(my)) return; locked = true; const o = opts.find(o => o.bug); o.li.append(make('b', 'gunn-said', 'gunn')); if (!(i === 3 && voice.open)) remark(() => fill(bag('locks', K.locks), { bug: plain(q.bug) }), 3); };
      const mine = await new Promise(res => {
        const choose = o => { if (!N.on) return; N.on = false; opts.forEach(x => { $('button', x.li).disabled = true; }); if (o) { o.li.classList.add('mine'); o.li.append(make('i', '', 'you')); } res(o); };
        opts.forEach(o => { o.li = make('li'); const b = make('button', 'lnk', o.t); b.onclick = () => choose(o); o.li.append(b); ul.append(o.li); });
        Object.assign(N, { on: true, opts, ul, t: 0, secs: i < 3 ? 0 : Math.max(9, 25 * .92 ** (i - 3)), late: () => choose(null) }); toKeys(ul);
        if (i === 3) say(K.water, { hold: 1.8 });
        wait(rand(1.8, 2.8)).then(() => { if (box.isConnected) lock(); });
      }); if (gone(my)) return;
      if (wet) { const from = wet; tween(.5, k => { if (!gone(my)) soak(from * (1 - k)); }).then(() => opts.forEach(o => o.li.classList.remove('under'))); }
      if (!locked) { lock(); await wait(.9); if (gone(my)) return; }
      opts.forEach(o => { o.li.classList.add(o.right ? 'right' : 'wrong'); o.li.classList.remove('under'); });
      const his = !q.right, d = { bug: plain(q.bug), right: plain(opts.find(o => o.right).t) };
      if (his) score.him++;
      if (mine && mine.right) { score.you++; snd.good(); const r = mine.li.getBoundingClientRect(); pay(aWorth(), cellX(r.left + Math.min(r.width, 420)), cellY(r.top + r.height / 2) + 6); } else snd.no();
      showHud();
      const zero = mine && mine.right && !score.him && score.you === 1;    // the score is a fraction too
      await say(fill(!mine ? bag('drowned', K.drowned) : zero ? K.overZero : bag(`k${mine.right}${his}`, mine.right ? his ? K.bothRight : K.youRight : his ? K.heRight : K.bothWrong), d), { hold: 1.7 }); if (gone(my)) return;
      if (score.him - score.you >= 3) break;
      if (i % 4 === 2) { if (i > 2 && U.pitch.due()) await U.pitch.money(); else await say(U.pitch.ad(), { hold: 1.8 }); if (gone(my)) return; }
    }
    await U.closePage(); if (!gone(my)) finish(my, 'quiz', 'him', fill(K.end.him, score));
  }
  U.modes.quiz = {
    tick(dt) {
      if (page.hidden) return; shut.t += dt; if (!N.on || !N.secs) return;
      N.t += dt; const h = page.clientHeight, box = page.getBoundingClientRect(), top = N.ul.getBoundingClientRect().top - box.top + 30, k = Math.min(1, N.t / N.secs); soak(Math.max(0, h - top) * k);
      N.opts.forEach(o => { if (under(o.li, box.top + h - wet)) $('button', o.li).disabled = true; });
      if (k >= 1) N.late();
    },
  };

  /* ------------------------------------------------------------------ 3. word search. your words are on the list. his are bugs, and he eats them. when he has finished his own he starts on yours */

  const WS = L.words, S = {};
  const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];
  function makeGrid(words, bugs, n, back) {
    for (let tries = 0; tries < 400; tries++) {
      const cells = Array(n * n).fill(''), his = new Set(), out = []; let ok = true;
      for (const w of words.concat(bugs)) {
        const bug = bugs.includes(w), spots = [];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) DIRS.forEach(([dx, dy], d) => {
          if (d > 3 && Math.random() > back) return;                       // mostly forwards, to begin with
          const ex = x + dx * (w.length - 1), ey = y + dy * (w.length - 1); if (ex < 0 || ey < 0 || ex >= n || ey >= n) return;
          const at = [...w].map((c, i) => (y + dy * i) * n + x + dx * i);
          if (at.every((k, i) => bug ? !cells[k] : !his.has(k) && (!cells[k] || cells[k] === w[i]))) spots.push(at);     // nothing is allowed to cross a bug, or he'd eat your letters by accident
        });
        if (!spots.length) { ok = false; break; }
        const at = spots[Math.floor(Math.random() * spots.length)]; at.forEach((k, i) => { cells[k] = w[i]; if (bug) his.add(k); }); out.push({ w, at, bug });
      }
      if (ok) return { cells: cells.map(c => c || 'BCDEFGHKLMNPRSTVWY'[Math.floor(Math.random() * 18)]), out };
    }
  }
  async function words() {
    const my = enter('words'), all = { you: 0, him: 0 }; opening();
    for (let level = 0; ; level++) {
      if (!await clear(my, true)) return;
      const how = await paper(my, level); if (gone(my)) return;
      const you = S.found.filter(o => o.done === 'you').length, him = S.found.filter(o => o.done === 'him').length, { set } = S; all.you += you; all.him += him;
      if (how === 'tired') return closing(my, 'words', all.you > all.him ? 'you' : all.you < all.him ? 'him' : 'same');
      await wait(.9); if (gone(my)) return; await until(() => !tongue.on); if (!await clear(my, false)) return;
      const s = set.title && (U.pitch.READS.find(r => r.t === set.title) || { t: set.title, w: 1500, u: set.u }), link = s && { t: set.u === ANTS_BOOK ? L.pitchOpen.book : L.pitchOpen.story, href: set.u, s };
      if (him > you) return finish(my, 'words', 'him', fill(WS.lost, { you, him }), link);
      if (link) { const a = await say(fill(WS.end, { n: set.words.length, title: `"${set.title}"` }), { picks: [link, L.pitchNo], hold: 14 }); if (gone(my)) return; if (a === 0) { U.pitch.opened(s, set.u === ANTS_BOOK ? 'book' : 'story'); await wait(3); } } else { await say(bag('wend', WS.endPlain)); if (!gone(my) && U.pitch.due()) await U.pitch.money(); }
      if (gone(my)) return;
    }
  }
  /* one sheet of it. kept when every word is found or eaten, or when he's tired */
  function paper(my, level) {
    const set = bag('sets', level < 2 ? WORD_SETS : WORD_SETS.concat(MORE_SETS)), n = Math.min(13, 11 + Math.floor((level + 1) / 2)), bugs = shuffle(BUG_WORDS.slice(0, 6 + level * 2)).slice(0, set.words.length > 6 ? 5 : 6), g = makeGrid(set.words, bugs, n, [.25, .5, .8, 1][Math.min(3, level)]) || makeGrid(set.words.slice(0, 6), bugs.slice(0, 4), n, .5);
    Object.assign(S, { my, set, n, g, level, from: -1, to: -1, down: false, tapped: false, keys: false, cur: 0, eat: level ? 9 : 13, quiet: 0, ad: 21, over: false, hungry: false, found: g.out.filter(o => !o.bug), his: g.out.filter(o => o.bug) });
    const box = make('div', 'in'), left = make('div', 'left-side'), grid = make('div', 'grid'), side = make('div', 'side'), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    grid.tabIndex = 0; grid.setAttribute('role', 'application'); grid.setAttribute('aria-label', 'word search. move with the arrow keys, press space on the first letter and again on the last one'); svg.setAttribute('viewBox', `0 0 ${n} ${n}`); svg.setAttribute('aria-hidden', 'true'); page.style.setProperty('--n', n);
    grid.append(svg); S.cells = g.cells.map(c => { const s = make('span', '', c); grid.append(s); return s; }); S.grid = grid; S.svg = svg;
    const gaps = level > 2, list = (who, all) => { const ul = make('ul', who); all.forEach(o => { o.li = make('li', '', gaps && who === 'mine' ? o.w.toLowerCase().replace(/[aeiou]/g, '_') : o.w.toLowerCase()); ul.append(o.li); }); return ul; };
    side.append(make('h3', '', 'you'), make('p', '', set.what), list('mine', S.found), make('h3', '', 'gunn'), list('his', S.his));
    left.append(grid); box.append(left, side); U.openPage('sheet words').append(box); fitWords(); if (U.keyboard) grid.focus({ preventScroll: true });
    grid.onfocus = () => { if (U.keyboard) S.cells[S.cur].classList.add('cur'); };
    grid.onpointerdown = e => { e.preventDefault(); grid.focus({ preventScroll: true }); const k = cellAt(e); if (k < 0) return; try { grid.setPointerCapture(e.pointerId); } catch (err) { /* fine */ } S.keys = false; if (S.from >= 0 && S.tapped && k !== S.from) { S.to = k; S.tapped = false; return check(); } S.from = S.to = k; S.down = true; S.tapped = false; mark(); };
    grid.onpointermove = e => { if (!S.down) return; const k = cellAt(e, true); if (k >= 0 && k !== S.to) { S.to = k; mark(); } };
    grid.onpointerup = () => { if (!S.down) return; S.down = false; if (S.to === S.from) { S.tapped = true; return; } check(); };
    hud({ stop: () => menu(), stopText: L.stop, right: () => ['you / gunn', stack(S.found.filter(o => o.done === 'you').length, S.his.concat(S.found).filter(o => o.done === 'him').length)] });
    say(!level ? WS.intro : gaps && level === 3 ? WS.vowels : bag('wmore', WS.more), { hold: 2 });
    return new Promise(res => { S.done = res; });
  }
  function fitWords() {
    const { W, P } = U, wide = W >= 640, gap = parseFloat(getComputedStyle($('.in', page)).paddingTop), room = page.clientHeight - gap - (wide ? 8 * P + 12 : 15 * P + $('.side', page).offsetHeight + 8), across = wide ? W - 88 - 250 : W - 28;
    page.style.setProperty('--cell', Math.floor(clamp(Math.min(room, across) / S.n, 19, U.P > 4 ? 60 : 48)) + 'px');
  }
  function cellAt(e, loose) {
    const r = S.grid.getBoundingClientRect(), c = r.width / S.n; let x = Math.floor((e.clientX - r.left) / c), y = Math.floor((e.clientY - r.top) / c);
    if (loose) { x = clamp(x, 0, S.n - 1); y = clamp(y, 0, S.n - 1); }
    return x < 0 || y < 0 || x >= S.n || y >= S.n ? -1 : y * S.n + x;
  }
  /* the letters between two cells, pulled onto the nearest straight line */
  function between(a, b) {
    const n = S.n, ax = a % n, ay = Math.floor(a / n), dx = b % n - ax, dy = Math.floor(b / n) - ay; if (!dx && !dy) return [a];
    const t = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, ux = Math.round(Math.cos(t)), uy = Math.round(Math.sin(t)), out = [];
    for (let i = 0, len = Math.max(Math.abs(dx), Math.abs(dy)); i <= len; i++) { const x = ax + ux * i, y = ay + uy * i; if (x < 0 || y < 0 || x >= n || y >= n) break; out.push(y * n + x); }
    return out;
  }
  function pen(at, cls) {                                                  // a ring round a word, like a biro on newspaper
    const n = S.n, r = .4, p = k => [k % n + .5, Math.floor(k / n) + .5], [x1, y1] = p(at[0]), [x2, y2] = p(at[at.length - 1]), d = hyp(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / d * r || 0, ny = (x2 - x1) / d * r || (at.length < 2 ? r : 0);
    const l = document.createElementNS('http://www.w3.org/2000/svg', 'path'); l.setAttribute('class', cls);
    l.setAttribute('d', `M${x1 + nx} ${y1 + ny}L${x2 + nx} ${y2 + ny}A${r} ${r} 0 0 0 ${x2 - nx} ${y2 - ny}L${x1 - nx} ${y1 - ny}A${r} ${r} 0 0 0 ${x1 + nx} ${y1 + ny}Z`); S.svg.append(l);
  }
  function mark() { S.svg.querySelectorAll('.now').forEach(l => l.remove()); if (S.from >= 0) pen(between(S.from, S.to), 'now'); }
  function unmark() { S.from = S.to = -1; S.tapped = false; mark(); }
  function check() {
    const at = between(S.from, S.to), w = at.map(k => S.cells[k].className === 'eaten' ? '' : S.g.cells[k]).join(''), back = [...w].reverse().join(''), o = S.found.find(o => !o.done && (o.w === w || o.w === back));
    unmark(); S.quiet = 0; if (S.over) return;
    if (!o) { snd.no(); if (w.length > 2) remark(() => fill(bag('wrong', WS.wrong), { n: w.toLowerCase() }), 1); return; }
    o.done = 'you'; o.li.className = 'done'; o.li.textContent = o.w.toLowerCase(); pen(o.at, 'got'); snd.good();
    const f = aWorth(), r = S.cells[o.at[Math.floor(o.at.length / 2)]].getBoundingClientRect(); pay(f, cellX(r.left), cellY(r.top)); showHud();
    if (S.found.every(o => o.done)) { S.over = true; return S.done('all'); }
    remark(() => fill(bag('found', WS.found), { frac: frText(f) }), 1);
  }
  function eatWord() {
    if (tongue.on) return;
    const mine = S.his.find(o => !o.done), o = mine || (S.level && shuffle(S.found).find(o => !o.done)); if (!o) return;
    const quick = .82 ** S.level; S.eat = (rand(12, 17) + (S.level ? 0 : 5 * Math.max(0, S.his.filter(o => o.done).length - S.found.filter(o => o.done).length))) * quick;
    if (!mine && !S.hungry) { S.hungry = true; S.eat = 5; remark(WS.hungry, 3); return; }       // he warns you, once
    o.eating = true; feel(gunn, 'hungry', 3); const my = S.my, now = S.g;
    wait(.8).then(() => {
      if (gone(my) || S.over || S.g !== now || o.done) return; o.done = 'him';
      const r = o.at.map(k => S.cells[k].getBoundingClientRect()), x = cellX(r.reduce((a, b) => a + b.left + b.width / 2, 0) / r.length), y = cellY(r.reduce((a, b) => a + b.top + b.height / 2, 0) / r.length);
      lick(x, y, {
        speed: 560,
        got() { o.at.forEach(k => { S.cells[k].className = 'eaten'; }); o.li.className = 'done'; splat(x, y, 8, 2); showHud(); return (c, a, b) => { c.fillStyle = PAL.k; [[-4, -1], [-1, 0], [2, -1]].forEach(([i, j]) => { c.fillRect(a + i, b + j, 2, 1); c.fillRect(a + i, b + j, 1, 3); }); }; },
        back() {
          if (S.over || S.g !== now) return; const all = S.his.every(o => o.done);
          if (S.found.every(o => o.done)) { S.over = true; S.done('all'); return; }
          remark(() => mine && all && !S.level ? WS.heFinished : fill(bag(mine ? 'ate' : 'ateYours', mine ? WS.ate : WS.ateYours), { bug: o.w.toLowerCase() }), mine && all ? 3 : 2);
        },
      });
    });
  }
  U.modes.words = {
    fonts: true, size() { if (S.grid && S.grid.isConnected) fitWords(); },
    tick(dt) {
      if (page.hidden || S.over || !S.grid || !S.grid.isConnected) return;
      shut.t += dt; if (tired() && !tongue.on && !S.down) { S.over = true; return S.done('tired'); }
      if ((S.eat -= dt) <= 0) eatWord();
      if ((S.ad -= dt) <= 0) S.ad = remark(U.pitch.ad, 1) ? 38 : 2;             // he can't help it
      if ((S.quiet += dt) > (S.level < 2 ? 24 : 40) && S.level < 4) { S.quiet = 0; const o = bag('hintw', S.found.filter(o => !o.done)); if (o) { const s = S.cells[o.at[0]]; s.classList.add('shaking'); wait(5).then(() => s.classList.remove('shaking')); remark(fill(WS.hint, { n: o.w[0].toLowerCase() }), 3); } }
    },
    key(e) {
      const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -S.n, ArrowDown: S.n }[e.key]; if (document.activeElement !== S.grid || S.over) return;
      if (d) { e.preventDefault(); const x = S.cur % S.n, to = S.cur + d; if (to < 0 || to >= S.n ** 2 || (d === -1 && !x) || (d === 1 && x === S.n - 1)) return; S.cells[S.cur].classList.remove('cur'); S.cur = to; S.cells[to].classList.add('cur'); if (S.keys) { S.to = to; mark(); } }
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (S.keys) { S.keys = false; S.to = S.cur; check(); } else { S.keys = true; S.from = S.to = S.cur; S.cells[S.cur].classList.add('cur'); mark(); } }
      if (e.key === 'Escape') { S.keys = false; unmark(); }
    },
    poke() { gunn.squeeze = .3; feel(gunn, 'tight', .8); },
  };

  /* ------------------------------------------------------------------ 4. crossword. he has started it for you. from the second one on, the pond comes up through the paper, and he helps */

  const CW = L.cross, Z = {}, asked = new Set();
  /* lays the answers across each other. tries a hundred times and keeps the fullest, squarest one */
  /* max: how many squares across. tall: how many down */
  function layCross(pool, want, max, tall = max) {
    let best = null;
    for (let t = 0; t < 110; t++) {
      const cells = new Map(), key = (x, y) => x + ',' + y, put = [], list = shuffle(pool).sort((a, b) => (b.must || 0) - (a.must || 0));
      let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
      const lay = (c, x, y, down) => { [...c.a].forEach((ch, i) => cells.set(key(x + (down ? 0 : i), y + (down ? i : 0)), ch)); put.push({ a: c.a, q: c.q, x, y, down }); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + (down ? 0 : c.a.length - 1)); y1 = Math.max(y1, y + (down ? c.a.length - 1 : 0)); };
      lay(list[0], 0, 0, Math.random() < .5);
      for (let pass = 0; pass < 2; pass++) for (const c of list) {
        if (put.length >= want || put.some(p => p.a === c.a)) continue;
        const spots = [];
        cells.forEach((ch, k) => { const [cx, cy] = k.split(',').map(Number); [...c.a].forEach((l, i) => { if (l !== ch) return; [true, false].forEach(down => {
          const x = cx - (down ? 0 : i), y = cy - (down ? i : 0), n = c.a.length, has = (a, b) => cells.has(key(a, b)); let cross = 0;
          if (Math.max(x1, x + (down ? 0 : n - 1)) - Math.min(x0, x) >= max || Math.max(y1, y + (down ? n - 1 : 0)) - Math.min(y0, y) >= tall) return;
          if (down ? has(x, y - 1) || has(x, y + n) : has(x - 1, y) || has(x + n, y)) return;
          for (let j = 0; j < n; j++) { const a = x + (down ? 0 : j), b = y + (down ? j : 0), now = cells.get(key(a, b)); if (now) { if (now !== c.a[j]) return; cross++; } else if (down ? has(a - 1, b) || has(a + 1, b) : has(a, b - 1) || has(a, b + 1)) return; }
          if (cross < n) spots.push({ x, y, down, cross });
        }); }); });
        if (spots.length) { const m = Math.max(...spots.map(s => s.cross)), s = spots.filter(s => s.cross === m), at = s[Math.floor(Math.random() * s.length)]; lay(c, at.x, at.y, at.down); }
      }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, musts = put.filter(p => pool.find(c => c.a === p.a).must).length, score = musts * 1000 + put.length * 100 - Math.abs(w - h) * 3 - w * h * .4;
      if (!best || score > best.score) best = { score, w, h, put: put.map(p => Object.assign(p, { x: p.x - x0, y: p.y - y0 })) };
    }
    best.put.sort((a, b) => a.y - b.y || a.x - b.x); let n = 0; const seen = {};
    best.put.forEach(p => { const k = p.x + ',' + p.y; p.n = seen[k] = seen[k] || ++n; });
    return best;
  }
  const cellsOf = p => [...p.a].map((_, i) => (p.y + (p.down ? i : 0)) * Z.w + p.x + (p.down ? 0 : i));
  async function cross() {
    const my = enter('cross'); let n = 0; asked.clear(); opening();
    for (let level = 0; ; level++) {
      if (!await clear(my, true)) return;
      const how = await puzzle(my, level); if (gone(my)) return; n += Z.mine;
      if (how === 'tired') return closing(my, 'cross', Z.mine * 2 >= Z.put.length || level ? 'you' : 'him');
      await wait(how === 'wet' ? .3 : 1); if (gone(my)) return;
      if (how === 'wet') { await say(CW.drowned, { hold: 1.4 }); if (gone(my) || !await clear(my, false)) return; return finish(my, 'cross', 'him', ''); }
      if (!await clear(my, false)) return;
      await say(level ? bag('cend', CW.end) : CW.end[0]); if (gone(my)) return;
      await (U.pitch.due() ? U.pitch.money() : U.pitch.go()); if (gone(my)) return;
    }
  }
  function puzzle(my, level) {
    const want = Math.min(10, 7 + level), size = Math.min(13, 11 + level);
    if (CLUES.filter(c => !asked.has(c.a)).length < 16) asked.clear();
    const first = c => !level && (c.a === 'ANTS' || c.a === 'GUNN'), pool = shuffle(CLUES.filter(c => !asked.has(c.a) && !first(c))).slice(0, 15).concat(CLUES.filter(first)).map(c => Object.assign({}, c, { must: first(c) ? 1 : 0 })), tall = clamp(Math.floor((Y(brim()) - (U.W < 640 ? 262 : 110)) / 21), 7, size), lay = layCross(pool, want, size, tall);
    lay.put.forEach(p => asked.add(p.a));
    Object.assign(Z, { my, level, w: lay.w, h: lay.h, put: lay.put, at: {}, now: null, i: 0, quiet: 0, ad: 26, over: false, mine: 0, told: false, rise: 0, help: 12, secs: level ? Math.max(75, 240 - 35 * level) : 0 });
    const box = make('div', 'in'), grid = make('div', 'cw'), side = make('div', 'side'), keys = make('div', 'keys'), clue = make('p', 'clue');
    box.append(clue, grid, side, keys); U.openPage('sheet cross').append(box); Z.grid = grid; Z.clue = clue; grid.style.setProperty('--w', Z.w);
    Z.put.forEach(p => { p.cells = cellsOf(p); p.cells.forEach((k, i) => { const c = Z.at[k] = Z.at[k] || { k, want: p.a[i], got: '', in: [] }; c.in.push(p); if (!i) c.n = p.n; }); });
    for (let k = 0; k < Z.w * Z.h; k++) {
      const c = Z.at[k]; if (!c) { grid.append(make('i')); continue; }
      const b = c.el = make('button'); b.type = 'button'; b.tabIndex = -1; b.append(make('b')); if (c.n) b.append(make('small', '', c.n)); b.onclick = () => { const both = c.in.length > 1 && c.in.includes(Z.now); pickClue(both && Z.i === Z.now.cells.indexOf(k) ? c.in.find(p => p !== Z.now) : c.in.includes(Z.now) ? Z.now : c.in[0], k); }; grid.append(b);
    }
    /* what he has already done. on the first one, one of them is right */
    const ant = !level && Z.put.find(p => p.a === 'ANTS'), taken = new Set(ant ? ant.cells : []), others = [];
    shuffle(Z.put.filter(p => p.a !== 'ANTS' && p.a !== 'GUNN' && BUG_BY_LENGTH[p.a.length])).forEach(p => { if (others.length < 2 && !p.cells.some(k => taken.has(k))) { others.push(p); p.cells.forEach(k => taken.add(k)); } });   // two that don't cross, so you can read them
    others.forEach(scrawl);
    if (ant) { ant.done = 'him'; ant.cells.forEach((k, i) => { const c = Z.at[k]; c.got = 'ANTS'[i]; c.his = c.ok = true; }); }
    const ul = make('ul'); Z.put.forEach(p => { const li = p.li = make('li'), b = make('button', '', ''); b.type = 'button'; b.append(make('b', '', p.n + (p.down ? ' ↓' : ' →')), make('span', '', p.q)); b.onclick = () => pickClue(p); li.append(b); ul.append(li); }); side.append(ul);
    ['qwertyuiop', 'asdfghjkl', 'zxcvbnm⌫'].forEach(r => { const d = make('div'); [...r].forEach(ch => { const b = make('button', '', ch); b.type = 'button'; b.onpointerdown = e => { e.preventDefault(); type(ch === '⌫' ? 'Backspace' : ch); }; if (ch === '⌫') b.setAttribute('aria-label', 'delete'); d.append(b); }); keys.append(d); });
    fitCross(); pickClue(Z.put.find(p => !p.done));
    hud({ stop: () => menu(), stopText: L.stop, right: () => ['done', stack(Z.put.filter(p => p.done).length, Z.put.length)] });
    say(!level ? fill(CW.intro, { n: others.length + (ant ? 1 : 0) }) : level === 1 ? CW.water : bag('cmore', CW.more), { hold: 2.2 });
    return new Promise(res => { Z.done = res; });
  }
  /* he writes a bug in it */
  function scrawl(p) { p.bug = bag('b' + p.a.length, BUG_BY_LENGTH[p.a.length]); p.cells.forEach((k, i) => { const c = Z.at[k]; if (!c.ok && (!c.got || c.his || Z.level > 1)) { c.got = p.bug[i]; c.his = true; } }); }
  function fitCross() {
    const { W, P } = U, wide = W >= 640, gap = parseFloat(getComputedStyle($('.in', page)).paddingTop), room = page.clientHeight - gap - 8 * P - (wide ? 12 : Z.clue.offsetHeight + $('.keys', page).offsetHeight + 12), across = wide ? page.clientWidth * .56 - 44 : W - 30;
    page.style.setProperty('--cell', Math.floor(clamp(Math.min(room / Z.h, across / Z.w), 18, U.P > 4 ? 58 : 44)) + 'px');
  }
  function paintCross() {
    Object.values(Z.at).forEach(c => { c.el.firstChild.textContent = c.got; c.el.className = (c.his ? 'his ' : '') + (c.ok ? 'ok ' : '') + (Z.now && Z.now.cells.includes(c.k) ? 'on ' : '') + (Z.now && Z.now.cells[Z.i] === c.k ? 'cur' : ''); });
    Z.put.forEach(p => { p.li.className = (p.done ? 'done ' : '') + (p === Z.now ? 'on' : ''); });
    if (Z.now) { Z.clue.innerHTML = ''; Z.clue.append(make('b', '', Z.now.n + (Z.now.down ? ' ↓ ' : ' → ')), Z.now.q); }
  }
  function pickClue(p, k) {
    if (!p) return; Z.now = p;
    if (p.done === 'him' && !Z.told) { Z.told = true; mutter(CW.mineRight); }
    Z.i = k !== undefined ? p.cells.indexOf(k) : Math.max(0, p.cells.findIndex(k => !Z.at[k].ok)); paintCross();
    if (p.li.scrollIntoView && U.W >= 640) p.li.scrollIntoView({ block: 'nearest' });
  }
  const step = d => { do Z.i += d; while (Z.now.cells[Z.i] !== undefined && Z.at[Z.now.cells[Z.i]].ok); Z.i = clamp(Z.i, 0, Z.now.cells.length - 1); };
  function type(ch) {
    if (Z.over || !Z.now) return; const c = Z.at[Z.now.cells[Z.i]]; Z.quiet = 0;
    if (ch === 'Backspace') { if (!c.ok && c.got) { c.got = ''; c.his = false; } else step(-1); return paintCross(); }
    if (!c.ok) { c.got = ch.toUpperCase(); c.his = false; snd.tick(); }
    const p = Z.now; step(1); c.in.forEach(solve); paintCross();
    if (!p.done && p.cells.every(k => Z.at[k].got && !Z.at[k].his)) { p.cells.forEach(k => { const el = Z.at[k].el; el.classList.add('no'); wait(.4).then(() => el.classList.remove('no')); }); snd.no(); }
  }
  function solve(p) {
    if (p.done || !p.cells.every(k => Z.at[k].got === Z.at[k].want)) return;
    p.done = 'you'; Z.mine++; p.cells.forEach(k => { Z.at[k].ok = true; if (Z.at[k].his) Z.at[k].his = false; });
    Z.rise = Math.max(0, Z.rise - .13);                                     // every one you get pushes the water back down
    const f = aWorth(), r = Z.at[p.cells[Math.floor(p.cells.length / 2)]].el.getBoundingClientRect(); snd.good(); pay(f, cellX(r.left + r.width / 2), cellY(r.top)); showHud();
    if (Z.put.every(p => p.done)) { Z.over = true; Z.done('all'); return; }
    remark(() => p.bug ? fill(bag('replaced', CW.replaced), { bug: p.bug.toLowerCase() }) : fill(bag('cright', CW.right), { frac: frText(f) }), 2);
    const now = Z.put; wait(.05).then(() => { if (Z.now === p && Z.put === now) pickClue(Z.put.find(p => !p.done)); });
  }
  U.modes.cross = {
    fonts: true, size() { if (Z.grid && Z.grid.isConnected) fitCross(); },
    tick(dt) {
      if (page.hidden || Z.over || !Z.now || !Z.grid.isConnected) return;
      shut.t += dt; if (tired() && !tongue.on) { Z.over = true; return Z.done('tired'); }
      if (Z.secs) {
        Z.rise += dt / Z.secs; const box = page.getBoundingClientRect(), h = page.clientHeight, top = Z.grid.getBoundingClientRect().top - box.top, line = box.top + h - wet; soak((h - top) * Math.min(1, Z.rise));
        Z.put.forEach(p => under(p.li, line)); if (Z.rise >= 1) { Z.over = true; return Z.done('wet'); }
        if ((Z.help -= dt) <= 0) { Z.help = Math.max(9, 24 - 4 * Z.level); const p = shuffle(Z.put).find(p => !p.done && p !== Z.now && BUG_BY_LENGTH[p.a.length] && !p.cells.every(k => Z.at[k].his)); if (p && remark(() => { scrawl(p); paintCross(); return fill(bag('helps', CW.helps), { bug: p.bug.toLowerCase() }); }, 2)) snd.tick(); }
      }
      if ((Z.ad -= dt) <= 0) Z.ad = remark(U.pitch.ad, 1) ? 40 : 2;
      if ((Z.quiet += dt) > 15) { Z.quiet = -8; const p = Z.now; if (p.done) return; const n = p.a.length; if (BUG_BY_LENGTH[n]) remark(() => fill(bag('chint', CW.hint), { n, bug: bag('b' + n, BUG_BY_LENGTH[n]).toLowerCase() }), 2); }
    },
    key(e) {
      if (!Z.now || Z.over || e.target.closest('#bar,.say')) return; const p = Z.now;
      if (/^[a-z]$/i.test(e.key)) { e.preventDefault(); return type(e.key); }
      if (e.key === 'Backspace') { e.preventDefault(); return type('Backspace'); }
      if (e.key === 'Enter' && !e.target.closest('.side')) { const open = Z.put.filter(q => !q.done || q === p); pickClue(open[(open.indexOf(p) + 1) % open.length]); }
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault();
      const k = p.cells[Z.i], x = k % Z.w + d[0], y = Math.floor(k / Z.w) + d[1], c = x < 0 || x >= Z.w ? null : Z.at[y * Z.w + x]; if (!c) return;
      pickClue(c.in.includes(p) ? p : c.in.find(q => q.down === !!d[1]) || c.in[0], c.k);
    },
    poke() { gunn.squeeze = .3; feel(gunn, 'tight', .8); },
  };

  const GAMES = { fractions, quiz, words, cross };
  return { start, menu, GAMES, G, S, Z, N, shut, wave, layCross, makeGrid };
})();
