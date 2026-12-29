/* The names on the water, and the four games. All of them pay in fractions.
   Every game is one short round. Win it, and the next one is harder. After a few of them, gunn decides that he's closed. */
U.games = (() => {
  'use strict';
  const { $, make, rand, clamp, hyp, CALM, TOUCH, bag, next, shuffle, mem, remember, wait, until, tween, ease, snd, gunn, feel, fill, voice, say, mutter, remark, tongue, lick, splat, pond, place, seat, brim, Y, cellX, cellY, sky, page, frText, stack, aWorth, purse, pay, hud, showHud, toKeys } = U, L = LINES, ASKS = U.asks;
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
    await place.fill(side => { if (!gone(my)) list.up(side); }); if (gone(my) || U.mode !== 'menu') return;          // or they've gone to the shop while it was filling up
    list.up(-1); list.up(1); idle = 0; toKeys(list.ul); say(L.welcome);
  }
  const tally = () => ['you / gunn', stack(mem.tally.you, mem.tally.him)];

  /* how hard each game is. it goes up when you win.
     and how many rounds you get before he closes. it's different every time, and he doesn't tell you. ?shut=1 makes it one */
  const level = { quiz: 0, cross: 0, words: 0, fractions: 0 }, shut = { n: 0, at: 0, from: 0 }, ASKED = parseInt(U.Q.get('shut'), 10);
  const opening = () => Object.assign(shut, { n: 0, at: ASKED > 0 ? ASKED : 2 + Math.floor(Math.random() * 4), from: U.clock }); opening();
  const minutes = () => { const n = Math.round((U.clock - shut.from) / 60); return n < 2 ? 'a whole minute' : `${ASKS.NUMBERS[Math.min(20, n)]} minutes`; };

  /* the end of a round. who was smarter: 'you', 'him' or 'same'. line: what he says about it. extra: a link, if the round was about one of the stories */
  async function finish(my, id, who, line, extra) {
    sky.classList.remove('aiming'); hud({ stop: () => menu(), stopText: L.back, right: tally });
    if (who !== 'same') { mem.tally[who]++; mem.won[id] = who; remember(); showHud(); } if (who !== 'him') level[id]++;
    const closed = ++shut.n >= shut.at, all = Object.keys(L.games).every(k => mem.won[k] === 'you'), first = all && !mem.crowned; if (all) { mem.crowned = true; remember(); }
    if (!closed && !await clear(my, false)) return;
    if (closed || !extra) { await say(line, { hold: 1.4 }); if (gone(my)) return; }
    if (closed) return closing(my, who);
    let sold = false; if (!extra && !first) { if (U.pitch.due()) { sold = true; await U.pitch.money(); } else if (shut.n % 2 === 0) { sold = true; await U.pitch.go(); } if (gone(my)) return; }
    const picks = extra ? [extra, L.again, L.another] : [L.again, L.another, L.shop];
    const a = await say(extra ? line : first ? L.verdict : sold ? bag('so', L.so) : who === 'you' ? bag('youWin', L.youWin) : who === 'him' ? bag('heWins', L.heWins) : L.nobodyWins, { picks, hold: 1e6 }); if (gone(my)) return;
    const what = picks[a];
    if (extra && what === extra) { U.pitch.opened(extra.s, 'story'); await wait(3); return gone(my) ? 0 : menu(); }
    if (what === L.again) return GAMES[id](true);
    const parting = what === L.shop ? await U.shop.visit() : ''; if (!gone(my)) menu(false, parting);
  }
  /* closing time. he eats the paper, if there is any. then you go to the shop, and he has something for you to read */
  async function closing(my, who) {
    await until(() => !tongue.on); if (gone(my)) return;
    await U.eatPage(); if (gone(my)) return;
    await place.dive(false); if (gone(my)) return;
    const C = L.closing, own = who === 'same' ? [] : C[who], line = own.length && Math.random() < .5 ? bag('shut' + who, own) : bag('shut', C.any);
    await say(fill(line, { n: minutes() }), { hold: 1.7 }); if (gone(my)) return; opening();
    const parting = await U.shop.visit('you', true); if (!gone(my)) menu(false, parting);
  }

  /* ------------------------------------------------------------------ the names of the games, standing on the water, some of them closer than others */

  let idle = 0, standing = [];
  function names() {
    const box = U.openPage('menu'), ul = make('ul', 'names'); ul.setAttribute('aria-label', 'games');
    standing = Object.entries(L.games).map(([id, name]) => {
      const li = make('li'), b = make('button', '', name), glass = make('canvas', 'glass'); b.type = 'button'; b.onclick = () => { snd.good(); GAMES[id](); }; b.inert = true; b.style.transform = 'translateY(105%)'; glass.setAttribute('aria-hidden', 'true'); li.append(b); ul.append(li); box.append(glass);
      return { id, li, b, glass, name, side: 0, on: false, up: 0 };
    });
    box.append(ul); lay();
    return {
      ul,
      up(side) {
        standing.filter(n => !n.on && n.side === side).forEach((n, i) => { n.on = true; wait(i * .14).then(() => { if (!n.li.isConnected) return; snd.tone(300, 520, .12, .03, 'sine');
          tween(CALM ? .01 : .5, k => { n.up = k; n.b.style.transform = k < 1 ? `translateY(${105 * (1 - k)}%)` : ''; }, ease.out).then(() => { n.b.inert = false; n.li.classList.add('dry'); }); }); });
      },
    };
  }
  /* far away and small, or close and big: [across, down, size]. down is how far it is from the bank to his pad. if it's right above him it stops short of his flower */
  function lay() {
    const { W, H, P } = U, hz = place.horizon(), deep = seat() - hz, low = W >= 620 || W > H, k = place.sharp();
    const f = low ? clamp(W * .031, W < 700 ? 18 : 23, 60) : clamp(W * .0535, 17, 32), edge = low ? 40 : W < 380 ? 12 : 16, [a, b] = H < 480 ? [.27, .74] : [.3, .68], x1 = H < 480 ? .28 : .31, at = low ? { quiz: [x1, a, .8], words: [1 - x1, a, .8], fractions: [.17, b, 1.12], cross: [.83, b, 1.12] } : { quiz: [.37, .25, .88], fractions: [.6, .5, .97], words: [.18, .82, .95], cross: [.83, .82, .95] };
    standing.forEach(n => {
      const [x, y, s] = at[n.id], px = Math.round(f * s); n.side = x < .5 || (!low && n.id === 'quiz') ? -1 : 1; n.b.style.fontSize = px + 'px';
      const w = n.li.offsetWidth, half = w / 2 + edge - 14, mid = clamp(W * x, half, W - half), over = Math.abs(mid - W / 2) < w / 2 + 8 * P, line = Y(Math.round(Math.min(hz + deep * y, over ? seat() - 37 - (px + 4) / P : 1e4))); Object.assign(n.li.style, { left: mid + 'px', top: line - n.li.offsetHeight + 'px' });
      /* the same name again, as a picture, for the water */
      const p = n.print = make('canvas'), c = p.getContext('2d'), st = getComputedStyle(n.b), tall = n.tall = Math.ceil(px * 1.12); p.width = Math.ceil(w * k); p.height = Math.ceil(tall * k); c.scale(k, k); c.font = `700 ${px}px ${st.fontFamily}`; c.fillStyle = PAL.T; c.textAlign = 'center'; c.fillText(n.name, w / 2, px * .88);
      n.glass.width = Math.ceil((w + 16) * k); n.glass.height = Math.ceil(tall * .9 * k); Object.assign(n.glass.style, { left: mid - w / 2 - 8 + 'px', top: line + 3 + 'px', width: w + 16 + 'px', height: tall * .9 + 'px' });
      const row = (line - U.OY) / P; n.box = [(mid - w / 2 - U.OX) / P, row - (px + 8) / P, (mid + w / 2 - U.OX) / P, row + (tall * .9 + 6) / P];
    });
    place.names = standing.map(n => n.box);
  }
  /* what the water does with them: it's them again, upside down and paler. it's drawn a row at a time. each row is pushed a little to one side, and the deeper it goes, the more the water breaks it up.
     it moves slowly, and nothing in it switches on and off */
  function reflect() {
    const k = place.sharp(), step = Math.max(1, Math.round(k)), t = CALM ? 0 : U.clock;
    standing.forEach((n, i) => {
      const { print: p, glass: g } = n, c = g.getContext('2d'), h = g.height; c.clearRect(0, 0, g.width, h); if (!n.up) return;
      for (let y = 0; y < h; y += step) {
        const from = Math.round(p.height * n.up) - y - step, d = y / k; if (from < 0) break;
        const u = y / h, gap = .5 - .5 * Math.cos((d / 5.2 - t * .22 + i * .3) * 6.283);
        c.globalAlpha = .8 * (1 - u) ** .8 * (1 - gap * (.35 + .6 * u)); c.drawImage(p, 0, from, p.width, step, 8 * k + Math.sin(d * .42 - t * 1.1 + i * 2) * (.5 + d * .055) * k, y, p.width, step);
      }
    });
  }
  function hudMenu() { hud({ bare: true, stop: () => U.goHome().then(there => { if (there) say(bag('stopped', L.stopped)); }), stopText: L.leave, more: [[L.shop, async () => { const now = U.run, parting = await U.shop.visit(); if (!gone(now)) menu(false, parting); }]] }); }
  async function menu(first, parting) {
    const my = enter('menu'); hudMenu(); if (!await clear(my, false) || U.mode !== 'menu') return;
    const list = names(); list.up(-1); list.up(1); idle = 0; toKeys(list.ul);
    say(parting || (first ? L.welcome : next('another', L.pickAnother)));
  }
  U.modes.menu = {
    tick(dt) { if (page.hidden) return; reflect(); if (voice.open || U.pitch.busy || pond.moving) { idle = Math.min(idle, 2); return; } if ((idle += dt) > 8) { idle = 0; U.pitch.due() ? U.pitch.money() : U.pitch.go(); } },
    fonts: true, size() { if (!page.hidden) lay(); },
  };

  /* ------------------------------------------------------------------ the pond comes up through the paper. how: 0 is dry, 1 is over the top of it */

  let wet = 0; const soak = px => { wet = px; page.style.setProperty('--soak', px + 'px'); };
  const under = (el, line) => { const r = el.getBoundingClientRect(), is = wet > 0 && r.top + r.height / 2 > line - 14; el.classList.toggle('under', is); return is; };
  /* how much of the bottom of a wide sheet is too wet to write on */
  const foot = () => U.H < 400 ? 28 : Math.max(50, 8 * U.P + 12);
  /* how far down the sheet the writing starts */
  const margin = () => { const s = getComputedStyle($('.in', page)); return parseFloat(s.paddingTop) + parseFloat(s.marginTop); };

  /* ------------------------------------------------------------------ 1. vulgar fractions. the bugs he owes money are carrying his things away */

  const F = L.fractions;
  /* i: how hard it is. speed: cells a second. grab: how long a bug sits there before it lifts the thing. wild: how much it swerves */
  const wave = i => { const n = 7 + 3 * i; return { n, left: n, next: 1.6, gap: Math.max(.45, 2 * .78 ** i), speed: Math.min(19, 12 + 1.7 * i), grab: Math.max(1.1, 2.8 * .87 ** i), wild: Math.min(2.4, 1 + .3 * Math.max(0, i - 1)), twos: i > 1, aunty: i ? .5 : 0, kinds: ['ant', 'fly', 'moth', 'beetle'].slice(0, clamp(i + 2, 2, 4)) }; };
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
    const my = enter('fractions'), i = level.fractions, was = again && G.things.find(t => t.state === 'gone'); Object.assign(G, { bugs: [], things: [], wave: null, aunty: null, hits: 0, misses: 0, streak: 0, missed: 0, idle: 0, spam: 0, seen: false });
    if (!await clear(my, false)) return;
    G.things = FLOOR.concat(WALL).map(id => ({ id, g: sprite('own-' + id, HOUSE[id]), w: HOUSE[id][0].length, h: HOUSE[id].length, state: 'away', dx: 0, dy: 0 }));
    layRoom(); room(); sky.classList.add('aiming');
    for (const t of G.things) { t.state = 'drop'; t.dy = -34; await wait(CALM ? 0 : .09); if (gone(my)) return; }
    if (!again && !mem.won.fractions) { const a = await say(F.intro[0], { hold: 1.4 }); if (gone(my)) return; if (a !== 'cut') say(fill(F.intro[1]), { hold: 3.4 }); }
    else say(was ? fill(F.cousin, { thing: F.things[was.id] }) : again && i ? F.more[Math.min(i, F.more.length) - 1] : F.introAgain, { hold: 1.6 });
    G.wave = wave(i); G.idle = 0;
    await until(() => gone(my) || !kept() || (!G.wave.left && !G.bugs.length && !G.aunty && still())); if (gone(my)) return;
    G.wave = null; G.bugs = []; await until(() => !tongue.on); await wait(.6); if (gone(my)) return;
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
      if (!w) return;
      if (w.left > 0 && (w.next -= dt) <= 0) { if (spawn(w)) { w.left--; if (w.twos && w.left && Math.random() < .35 && spawn(w)) w.left--; } w.next = w.gap * rand(.7, 1.3); }
      /* aunty is only visiting */
      const a = G.aunty;
      if (!a && w.left < w.n * w.aunty) { w.aunty = 0; const from = Math.random() < .5 ? -1 : 1; G.aunty = { kind: 'aunty', friend: true, dir: -from, x: from < 0 ? -10 : U.C + 10, y0: rand(.3, .55) * seat(), t: 0, y: 0 }; if (!G.seen) { G.seen = true; say(F.aunty, { hold: 1.6 }); } }
      if (a) { a.t += dt; a.x += a.dir * 24 * clamp(U.C / 300, .6, 1.1) * dt; a.y = a.y0 + Math.sin(a.t * 2.1) * 13; if (a.x < -14 || a.x > U.C + 14) G.aunty = null; }
      for (let i = G.bugs.length - 1; i >= 0; i--) {
        const b = G.bugs[i], t = b.t, at = homeOf(t);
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

  /* ------------------------------------------------------------------ 2. general knowledge. five questions. he always says it's a bug. from the fourth one on, the pond comes up while you're thinking */

  const K = L.quiz, N = { on: false }, FIVE = 5; let asking = null;          // asking: the questions for one place, and how far down them you are, so no round repeats another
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
    const my = enter('quiz'), hard = level.quiz, score = { you: 0, him: 0 }; N.on = false; hud({ stop: () => menu(), stopText: L.stop, right: () => ['you / gunn', stack(score.you, score.him)] });
    let where = U.pretend.place || mem.place; const tight = U.H < 700, known = QUESTIONS[where] || ASKS.isCode(where);
    if (!await clear(my, tight && known)) return;                           // if there isn't much room, he gets out of the way of the questions too
    if (!known) {
      const g = lost ? '' : ASKS.guess(), a = g ? await say(fill(K.where, { place: ASKS.called(g) }), { picks: K.whereYesNo, hold: 1e6 }) : 1; if (gone(my)) return;
      if (a === 0) where = g; else { await place.dive(tight); if (gone(my)) return; say(g || lost ? K.whereElse : K.whereUnknown, { hold: 1e6 }); where = await whichPlace(my); if (gone(my)) return; }
      mem.place = where; remember(); await place.dive(tight); if (gone(my)) return;
    }
    if (!asking || asking.where !== where) asking = { where, ask: ASKS.starting(where), n: 0 };
    await say(again ? next('qmore', K.more) : where === 'animals' ? K.noIdea : fill(QUESTIONS[where] ? K.intro : K.introAway, { place: ASKS.called(where) }), { hold: 1.2 }); if (gone(my)) return;
    for (let i = 0; i < FIVE; i++) {
      const q = asking.ask(asking.n++), opts = shuffle([{ t: q.bug, bug: true, right: !q.right }].concat(q.right ? { t: q.right, right: true } : [], q.wrong.map(t => ({ t }))));
      const box = make('div', 'in'), head = make('p', 'n', K.question), ul = make('ul', 'opts');
      head.insertAdjacentHTML('beforeend', stack(i + 1, FIVE));
      if (where !== 'animals' && !i) { const b = make('button', 'lnk', fill(K.notThere, { place: ASKS.called(where) })); b.onclick = () => { mem.place = ''; U.pretend.place = ''; remember(); quiz(false, true); }; head.append(b); }
      const h2 = make('h2', '', q.word ? '' : q.q); if (q.word) { const at = q.q.indexOf(q.word), w = make('span', '', q.word); w.lang = q.lang; h2.append(q.q.slice(0, at), w, q.q.slice(at + q.word.length)); }
      box.append(head, h2, ul); U.openPage('sheet quiz').append(box);
      let locked = false;
      const lock = () => { if (locked || gone(my)) return; locked = true; const o = opts.find(o => o.bug); o.li.append(make('b', 'gunn-said', 'gunn')); if (!(!hard && i === 3 && voice.open)) remark(() => fill(bag('locks', K.locks), { bug: plain(q.bug) }), 3); };
      const mine = await new Promise(res => {
        const choose = o => { if (!N.on) return; N.on = false; opts.forEach(x => { $('button', x.li).disabled = true; }); if (o) { o.li.classList.add('mine'); o.li.append(make('i', '', 'you')); } res(o); };
        opts.forEach(o => { o.li = make('li'); const b = make('button', 'lnk', o.t); b.onclick = () => choose(o); o.li.append(b); ul.append(o.li); });
        Object.assign(N, { on: true, opts, ul, t: 0, secs: hard ? Math.max(9, 21 * .82 ** (hard - 1) - i * .8) : i < 3 ? 0 : 25, late: () => choose(null) }); toKeys(ul);
        if (!hard && i === 3) say(K.water, { hold: 1.8 });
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
      await say(fill(!mine ? bag('drowned', K.drowned) : zero ? K.overZero : bag(`k${mine.right}${his}`, mine.right ? his ? K.bothRight : K.youRight : his ? K.heRight : K.bothWrong), d), { hold: 1.1 }); if (gone(my)) return;
    }
    const who = score.you > score.him ? 'you' : score.you < score.him ? 'him' : 'same'; finish(my, 'quiz', who, fill(K.end[who], score));
  }
  U.modes.quiz = {
    tick(dt) {
      if (page.hidden || !N.on || !N.secs) return;
      N.t += dt; const h = page.clientHeight, box = page.getBoundingClientRect(), top = N.ul.getBoundingClientRect().top - box.top + 30, k = Math.min(1, N.t / N.secs); soak(Math.max(0, h - top) * k);
      N.opts.forEach(o => { if (under(o.li, box.top + h - wet)) $('button', o.li).disabled = true; });
      if (k >= 1) N.late();
    },
  };

  /* ------------------------------------------------------------------ 3. word search. five words for you. his are bugs, and he eats them. when he has finished his own he starts on yours, so it's never a long one */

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
  async function words(again) {
    const my = enter('words'), hard = level.words; if (!await clear(my, true)) return;
    await paper(my, hard, again); if (gone(my)) return; await wait(.7); await until(() => !tongue.on); if (gone(my)) return;
    const you = S.found.filter(o => o.done === 'you').length, him = S.found.concat(S.his).filter(o => o.done === 'him').length, { set } = S, who = you > him ? 'you' : you < him ? 'him' : 'same';
    const s = set.title && (U.pitch.READS.find(r => r.t === set.title) || { t: set.title, w: 1500, u: set.u }), link = s && { t: set.u === ANTS_BOOK ? L.pitchOpen.book : L.pitchOpen.story, href: set.u, s };
    finish(my, 'words', who, who === 'him' ? fill(WS.lost, { you, him }) : link ? fill(WS.end, { n: ASKS.NUMBERS[you], title: `"${set.title}"` }) : bag('wend', WS.endPlain), link);
  }
  /* one sheet of it. kept when every word is found or eaten */
  function paper(my, hard, again) {
    const set = bag(hard ? 'sets2' : 'sets', hard ? WORD_SETS.concat(MORE_SETS) : WORD_SETS), n = U.H < 400 ? 9 : [9, 9, 10, 10][hard] || 11, mine = shuffle(set.words.filter(w => w.length <= n)).slice(0, 5), bugs = shuffle(BUG_WORDS.slice(0, 6 + hard * 2)).slice(0, hard > 1 ? 5 : 4), back = [.2, .5, .8][hard] || 1, g = makeGrid(mine, bugs, n, back) || makeGrid(mine, bugs, n + 1, back) || makeGrid(mine.slice(0, 4), bugs.slice(0, 3), n + 1, .5);
    Object.assign(S, { my, set, n: Math.sqrt(g.cells.length), g, hard, from: -1, to: -1, down: null, lit: [], last: -1, alone: 0, keys: false, cur: 0, eat: hard ? 8 : 11, quiet: 0, ad: 21, over: false, hungry: false, found: g.out.filter(o => !o.bug), his: g.out.filter(o => o.bug) }); S.least = Math.min(...S.found.map(o => o.w.length));
    const box = make('div', 'in'), left = make('div', 'left-side'), grid = make('div', 'grid'), side = make('div', 'side'), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    grid.tabIndex = 0; grid.setAttribute('role', 'application'); grid.setAttribute('aria-label', 'word search. move with the arrow keys, press space on the first letter and again on the last one'); svg.setAttribute('viewBox', `0 0 ${S.n} ${S.n}`); svg.setAttribute('aria-hidden', 'true'); page.style.setProperty('--n', S.n);
    grid.append(svg); S.cells = g.cells.map(c => { const s = make('span', '', c); grid.append(s); return s; }); S.grid = grid; S.svg = svg;
    const gaps = hard > 2, list = (who, all) => { const ul = make('ul', who); all.forEach(o => { o.li = make('li', '', gaps && who === 'mine' ? o.w.toLowerCase().replace(/[aeiou]/g, '_') : o.w.toLowerCase()); ul.append(o.li); }); return ul; };
    side.append(make('h3', '', 'you'), make('p', '', set.what), list('mine', S.found), make('h3', '', 'gunn'), list('his', S.his));
    left.append(grid); box.append(left, side); U.openPage('sheet words').append(box); fitWords(); if (U.keyboard) grid.focus({ preventScroll: true });
    grid.onfocus = () => { if (U.keyboard) S.cells[S.cur].classList.add('cur'); };
    grid.onpointerdown = e => { if (e.button || !e.isPrimary) return; e.preventDefault(); grid.focus({ preventScroll: true }); const k = cellAt(e); if (k < 0) return; try { grid.setPointerCapture(e.pointerId); } catch (err) { /* fine */ } S.keys = false; S.down = [e.clientX, e.clientY]; S.from = S.to = k; mark(); };
    /* it's only a drag once it has gone a little way. a finger always slips a bit */
    grid.onpointermove = e => { if (!S.down || !e.isPrimary) return; const k = cellAt(e, true); if (k === S.to || (S.to === S.from && hyp(e.clientX - S.down[0], e.clientY - S.down[1]) < S.cells[0].offsetWidth * .4)) return; S.to = k; mark(); };
    grid.onpointerup = e => { if (!S.down || !e.isPrimary) return; grid.onpointermove(e); S.down = null; check(); };
    grid.onpointercancel = () => { S.down = null; unmark(); };
    hud({ stop: () => menu(), stopText: L.stop, right: () => ['you / gunn', stack(S.found.filter(o => o.done === 'you').length, S.his.concat(S.found).filter(o => o.done === 'him').length)] });
    say(!again ? WS.intro : gaps ? WS.vowels : bag('wmore', WS.more), { hold: 2 });
    return new Promise(res => { S.done = res; });
  }
  function fitWords() {
    const { W, P } = U, wide = W >= 640, room = page.clientHeight - margin() - (wide ? foot() : 15 * P + $('.side', page).offsetHeight + 8), across = wide ? W - 88 - 250 : W - 28;
    page.style.setProperty('--cell', Math.floor(clamp(Math.min(room, across) / S.n, U.H < 400 ? 17 : 19, U.P > 4 ? 60 : 48)) + 'px');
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
  /* two lots of letters as one line, if there's no gap between them and no corner */
  function join(a, b) { const all = [...new Set([...a, ...b])].sort((x, y) => x - y), line = between(all[0], all[all.length - 1]); return all.length === line.length && all.every((k, i) => k === line[i]) ? all : null; }
  /* what you're picking now, with whatever was lit already, if it carries on from it */
  const grow = at => join(S.lit, at) || join([S.last], at) || at;
  function mark() {
    S.svg.querySelectorAll('.now').forEach(l => l.remove());
    const at = S.from < 0 ? [] : between(S.from, S.to), all = at.length ? grow(at) : S.lit; if (all.length) pen(all, 'now');
    if (at.length === 1 && all.length === 1 && S.lit.length) pen(S.lit, 'now');       // the first letter of a word, while you press on its last
  }
  function light(at, last) { S.lit = at; S.last = last; S.alone = 0; mark(); }
  function unmark() { S.from = S.to = -1; light([], -1); }
  const read = at => at.map(k => S.cells[k].classList.contains('eaten') ? ' ' : S.g.cells[k]).join('');
  /* which of your words the letters spell, forwards or backwards */
  const spells = at => { const w = read(at), back = [...w].reverse().join(''); return S.found.find(o => !o.done && (o.w === w || o.w === back)); };
  /* every stretch of a line that has all of what you've just picked in it */
  function stretches(all, at) { const i = at.map(k => all.indexOf(k)), out = []; for (let a = 0; a <= Math.min(...i); a++) for (let b = all.length; b > Math.max(...i); b--) out.push(all.slice(a, b)); return out; }
  /* there are three ways to pick a word: across it in one go, its first letter and then its last, or one letter at a time. whatever you tap stays lit, so that nobody taps and gets nothing */
  function check() {
    const at = between(S.from, S.to), k = at[at.length - 1], tap = at.length < 2, all = grow(at), was = S.lit; S.from = S.to = -1; S.quiet = 0; if (S.over) return unmark();
    if (tap && S.cells[k].classList.contains('eaten')) return mark(); if (tap && was.includes(k)) return light(was, k);
    const ends = tap && was.length ? [was[0], was[was.length - 1], S.last].map(a => between(a, k)).filter(l => l[l.length - 1] === k) : [];
    const o = stretches(all, at).concat(ends).map(spells).find(Boolean); if (o) return got(o);
    /* it isn't a word. he only says so if you've finished, or if it can't turn into one */
    const his = S.his.some(o => o.at.length === all.length && o.at.every(c => all.includes(c)));
    if (!tap) return at.length < S.least && !his ? light(all, k) : wrong(at);
    const by = all[all[0] === k ? 1 : all.length - 2], nowhere = all.length >= S.least && !S.g.out.some(o => !o.done && o.at.includes(k) && o.at.includes(by));
    const no = was.length === 1 && ends.length && ends[0].length >= S.least ? ends[0] : nowhere || his ? all : null; if (no) wrong(no);
    light(no ? [k] : all, k);
  }
  function wrong(at) {
    unmark(); pen(at, 'no'); const l = S.svg.lastChild; setTimeout(() => l.remove(), 700); snd.no();
    const n = read(at).replace(/ /g, '').toLowerCase(); if (n.length > 2) remark(() => fill(bag('wrong', WS.wrong), { n }), 1);
  }
  function got(o) {
    unmark(); S.told = true; o.done = 'you'; o.li.className = 'done'; o.li.textContent = o.w.toLowerCase(); pen(o.at, 'got'); snd.good();
    const f = aWorth(), r = S.cells[o.at[Math.floor(o.at.length / 2)]].getBoundingClientRect(); pay(f, cellX(r.left), cellY(r.top)); showHud();
    if (S.found.every(o => o.done)) { S.over = true; return S.done('all'); }
    remark(() => fill(bag('found', WS.found), { frac: frText(f) }), 1);
  }
  function eatWord() {
    if (tongue.on) return;
    const mine = S.his.find(o => !o.done), o = mine || shuffle(S.found).find(o => !o.done); if (!o) return;
    S.eat = rand(10, 13) * .85 ** S.hard + (S.hard ? 0 : 2 * Math.max(0, S.his.filter(o => o.done).length - S.found.filter(o => o.done).length));
    if (!mine && !S.hungry) { S.hungry = true; S.eat = 5; remark(WS.hungry, 3); return; }       // he warns you, once
    o.eating = true; feel(gunn, 'hungry', 3); const my = S.my, now = S.g;
    wait(.8).then(() => {
      if (gone(my) || S.over || S.g !== now || o.done) return; o.done = 'him';
      const r = o.at.map(k => S.cells[k].getBoundingClientRect()), x = cellX(r.reduce((a, b) => a + b.left + b.width / 2, 0) / r.length), y = cellY(r.reduce((a, b) => a + b.top + b.height / 2, 0) / r.length);
      lick(x, y, {
        speed: 560,
        got() { o.at.forEach(k => { S.cells[k].className = 'eaten'; }); if (S.lit.some(k => o.at.includes(k))) light([], -1); o.li.className = 'done'; splat(x, y, 8, 2); showHud(); return (c, a, b) => { c.fillStyle = PAL.k; [[-4, -1], [-1, 0], [2, -1]].forEach(([i, j]) => { c.fillRect(a + i, b + j, 2, 1); c.fillRect(a + i, b + j, 1, 3); }); }; },
        back() {
          if (S.over || S.g !== now) return; const all = S.his.every(o => o.done);
          if (S.found.every(o => o.done)) { S.over = true; S.done('all'); return; }
          remark(() => mine && all && !S.hard ? WS.heFinished : fill(bag(mine ? 'ate' : 'ateYours', mine ? WS.ate : WS.ateYours), { bug: o.w.toLowerCase() }), mine && all ? 3 : 2);
        },
      });
    });
  }
  U.modes.words = {
    fonts: true, size() { if (S.grid && S.grid.isConnected) fitWords(); },
    tick(dt) {
      if (page.hidden || S.over || !S.grid || !S.grid.isConnected) return;
      if ((S.eat -= dt) <= 0) eatWord();
      if ((S.ad -= dt) <= 0) S.ad = remark(U.pitch.ad, 1) ? 38 : 2;             // he can't help it
      if (!S.told && S.lit.length === 1 && !S.down && (S.alone += dt) > 2.8) S.told = remark(WS.one, 2);      // the first time, they might not know that they can go on
      if ((S.quiet += dt) > (S.hard ? 24 : 15) && S.hard < 4) { S.quiet = 0; const o = bag('hintw', S.found.filter(o => !o.done)); if (o) { const s = S.cells[o.at[0]]; s.classList.add('shaking'); wait(5).then(() => s.classList.remove('shaking')); remark(fill(WS.hint, { n: o.w[0].toLowerCase() }), 3); } }
    },
    key(e) {
      const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -S.n, ArrowDown: S.n }[e.key]; if (document.activeElement !== S.grid || S.over) return;
      if (d) { e.preventDefault(); const x = S.cur % S.n, to = S.cur + d; if (to < 0 || to >= S.n ** 2 || (d === -1 && !x) || (d === 1 && x === S.n - 1)) return; S.cells[S.cur].classList.remove('cur'); S.cur = to; S.cells[to].classList.add('cur'); if (S.keys) { S.to = to; mark(); } }
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (S.keys) { S.keys = false; S.to = S.cur; check(); } else { S.keys = true; S.from = S.to = S.cur; S.cells[S.cur].classList.add('cur'); mark(); } }
      if (e.key === 'Escape') { S.keys = false; unmark(); }
    },
    poke() { gunn.squeeze = .3; feel(gunn, 'tight', .8); },
  };

  /* ------------------------------------------------------------------ 4. crossword. five clues. he has started it for you. from the second round on, the pond comes up through the paper, and he helps */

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
  async function cross(again) {
    const my = enter('cross'); if (!await clear(my, true)) return;
    const how = await puzzle(my, level.cross, again); if (gone(my)) return; await wait(how === 'wet' ? .3 : .9); if (gone(my)) return;
    finish(my, 'cross', how === 'wet' ? 'him' : 'you', how === 'wet' ? CW.drowned : next('cend', CW.end));
  }
  function puzzle(my, hard, again) {
    const want = [5, 5, 6, 6][hard] || 7, size = hard > 2 ? 10 : 9;
    if (CLUES.filter(c => !asked.has(c.a)).length < 16) asked.clear();
    const first = c => !hard && (c.a === 'ANTS' || c.a === 'GUNN'), pool = shuffle(CLUES.filter(c => !asked.has(c.a) && !first(c))).slice(0, 15).concat(CLUES.filter(first)).map(c => Object.assign({}, c, { must: first(c) ? 1 : 0 })), tall = clamp(Math.floor((Y(brim()) - (stacked() ? 310 : 110)) / 21), 6, size), lay = layCross(pool, want, size, tall);
    lay.put.forEach(p => asked.add(p.a));
    Object.assign(Z, { my, hard, w: lay.w, h: lay.h, put: lay.put, at: {}, now: null, i: 0, quiet: 0, stuck: 0, ad: 26, over: false, told: false, rise: 0, help: 14, secs: hard ? Math.max(60, 150 - 18 * hard) : 0 });
    const box = make('div', 'in'), grid = make('div', 'cw'), side = make('div', 'side'), keys = make('div', 'keys'), clue = make('p', 'clue');
    box.append(clue, grid, side, keys); U.openPage('sheet cross').append(box); Z.grid = grid; Z.clue = clue; grid.style.setProperty('--w', Z.w);
    Z.put.forEach(p => { p.cells = cellsOf(p); p.cells.forEach((k, i) => { const c = Z.at[k] = Z.at[k] || { k, want: p.a[i], got: '', in: [] }; c.in.push(p); if (!i) c.n = p.n; }); });
    for (let k = 0; k < Z.w * Z.h; k++) {
      const c = Z.at[k]; if (!c) { grid.append(make('i')); continue; }
      const b = c.el = make('button'); b.type = 'button'; b.tabIndex = -1; b.append(make('b')); if (c.n) b.append(make('small', '', c.n)); b.onclick = () => { const both = c.in.length > 1 && c.in.includes(Z.now); pickClue(both && Z.i === Z.now.cells.indexOf(k) ? c.in.find(p => p !== Z.now) : c.in.includes(Z.now) ? Z.now : c.in[0], k); }; grid.append(b);
    }
    /* what he has already done. on the first one, one of them is right */
    const ant = !hard && Z.put.find(p => p.a === 'ANTS'), taken = new Set(ant ? ant.cells : []), others = [];
    shuffle(Z.put.filter(p => p.a !== 'ANTS' && p.a !== 'GUNN' && BUG_BY_LENGTH[p.a.length])).forEach(p => { if (others.length < (ant ? 1 : 2) && !p.cells.some(k => taken.has(k))) { others.push(p); p.cells.forEach(k => taken.add(k)); } });   // if there are two they don't cross, so you can read them
    others.forEach(scrawl);
    if (ant) { ant.done = 'him'; ant.cells.forEach((k, i) => { const c = Z.at[k]; c.got = 'ANTS'[i]; c.his = c.ok = true; }); }
    const ul = make('ul'); Z.put.forEach(p => { const li = p.li = make('li'), b = make('button', '', ''); b.type = 'button'; b.append(make('b', '', p.n + (p.down ? ' ↓' : ' →')), make('span', '', p.q)); b.onclick = () => pickClue(p); li.append(b); ul.append(li); }); side.append(ul);
    ['qwertyuiop', 'asdfghjkl', 'zxcvbnm⌫'].forEach(r => { const d = make('div'); [...r].forEach(ch => { const b = make('button', '', ch); b.type = 'button'; b.onpointerdown = e => { e.preventDefault(); type(ch === '⌫' ? 'Backspace' : ch); }; if (ch === '⌫') b.setAttribute('aria-label', 'delete'); d.append(b); }); keys.append(d); });
    fitCross(); pickClue(Z.put.find(p => !p.done));
    hud({ stop: () => menu(), stopText: L.stop, right: () => ['done', stack(Z.put.filter(p => p.done).length, Z.put.length)] });
    say(!again || !hard ? fill(CW.intro, { n: ASKS.NUMBERS[others.length + (ant ? 1 : 0)] }) : hard === 1 ? CW.water : bag('cmore', CW.more), { hold: 2.2 });
    return new Promise(res => { Z.done = res; });
  }
  /* he writes a bug in it */
  function scrawl(p) { p.bug = bag('b' + p.a.length, BUG_BY_LENGTH[p.a.length]); p.cells.forEach((k, i) => { const c = Z.at[k]; if (!c.ok && (!c.got || c.his || Z.hard > 1)) { c.got = p.bug[i]; c.his = true; } }); }
  /* on a touch screen it needs its own keys. they go under the squares, or beside them if the screen is wider than it's tall. the whole list of clues is there too, if there's room for it */
  const stacked = () => U.W < 640 || (TOUCH && U.H > U.W);
  function fitCross() {
    const { W, P } = U, d = page.dataset, keys = $('.keys', page), tall = page.clientHeight - margin(); d.keys = stacked() ? 'under' : TOUCH ? 'beside' : 'none'; d.list = stacked() ? 'no' : 'yes';
    if (d.keys === 'beside' && $('.side', page).offsetHeight + keys.offsetHeight > tall - 8 * P - 26) d.list = 'no';
    /* if only one clue shows at a time, it gets as much room as the longest one needs, so nothing moves when you pick another */
    Z.clue.style.minHeight = ''; if (d.list === 'no') { const most = Math.max(...Z.put.map(p => { showClue(p); return Z.clue.offsetHeight; })); Z.clue.style.minHeight = most + 'px'; if (Z.now) showClue(Z.now); }
    const room = tall - (stacked() ? 14 * P + Z.clue.offsetHeight + keys.offsetHeight + 12 : foot()), across = W < 640 ? W - 30 : page.clientWidth * (stacked() ? 1 : .56) - (stacked() ? 88 : 44);
    const cell = Math.floor(clamp(Math.min(room / Z.h, across / Z.w), 18, U.P > 4 ? 76 : 60)); page.style.setProperty('--cell', cell + 'px'); d.tiny = cell < 34 ? 'yes' : 'no'; d.tight = cell < 46 ? 'yes' : 'no';
  }
  function paintCross() {
    Object.values(Z.at).forEach(c => { c.el.firstChild.textContent = c.got; c.el.className = (c.his ? 'his ' : '') + (c.ok ? 'ok ' : '') + (Z.now && Z.now.cells.includes(c.k) ? 'on ' : '') + (Z.now && Z.now.cells[Z.i] === c.k ? 'cur' : ''); });
    Z.put.forEach(p => { p.li.className = (p.done ? 'done ' : '') + (p === Z.now ? 'on' : ''); });
    if (Z.now) showClue(Z.now);
  }
  function showClue(p) { Z.clue.replaceChildren(make('b', '', p.n + (p.down ? ' ↓ ' : ' → ')), fill(p.q)); }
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
  /* the first time you're stuck he tells you it's a bug. the second time he gives you a letter, so nobody is ever stuck for long */
  function letter(p) {
    const c = p.cells.map(k => Z.at[k]).find(c => !c.ok); if (!c || !remark(() => fill(bag('cletter', CW.letter), { l: c.want.toLowerCase() }), 2)) return;
    c.got = c.want; c.his = false; c.ok = true; snd.tick(); if (Z.at[p.cells[Z.i]].ok) step(1); c.in.forEach(solve); paintCross();
  }
  function solve(p) {
    if (p.done || !p.cells.every(k => Z.at[k].got === Z.at[k].want)) return;
    p.done = 'you'; p.cells.forEach(k => { Z.at[k].ok = true; if (Z.at[k].his) Z.at[k].his = false; });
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
      if (Z.secs) {
        Z.rise += dt / Z.secs; const box = page.getBoundingClientRect(), h = page.clientHeight, top = Z.grid.getBoundingClientRect().top - box.top, line = box.top + h - wet; soak((h - top) * Math.min(1, Z.rise));
        Z.put.forEach(p => under(p.li, line)); under(Z.clue, line); if (Z.rise >= 1) { Z.over = true; return Z.done('wet'); }
        if ((Z.help -= dt) <= 0) { Z.help = Math.max(9, 24 - 4 * Z.hard); const p = shuffle(Z.put).find(p => !p.done && p !== Z.now && BUG_BY_LENGTH[p.a.length] && !p.cells.every(k => Z.at[k].his)); if (p && remark(() => { scrawl(p); paintCross(); return fill(bag('helps', CW.helps), { bug: p.bug.toLowerCase() }); }, 2)) snd.tick(); }
      }
      if ((Z.ad -= dt) <= 0) Z.ad = remark(U.pitch.ad, 1) ? 40 : 2;
      if ((Z.quiet += dt) > 13) { Z.quiet = 0; const p = Z.now, n = p.a.length; if (p.done) return; if (Z.stuck++ % 2 || !BUG_BY_LENGTH[n]) letter(p); else remark(() => fill(bag('chint', CW.hint), { n: ASKS.NUMBERS[n], bug: bag('b' + n, BUG_BY_LENGTH[n]).toLowerCase() }), 2); }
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
  return { start, menu, GAMES, G, S, Z, N, shut, level, wave, layCross, makeGrid };
})();
