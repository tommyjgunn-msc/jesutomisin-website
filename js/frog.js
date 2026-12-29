/* The front page: gunn in the corner, bugs going past, a plug you shouldn't touch, and what he does when you leave him alone.
   And everything that starts it all up. */
(() => {
  'use strict';
  const { $, rand, clamp, lerp, hyp, CALM, TOUCH, bag, next, mem, remember, wait, snd, gunn, feel, fill, voice, say, mutter, tongue, lick, splat, pond, place, X, Y, cellX, cellY, sky } = U, L = LINES;

  const gunnBtn = $('#gunn'), feedBtn = $('#feed'), plugBtn = $('#plug');

  /* ------------------------------------------------------------------ what jesutomisin is currently doing */

  const statuses = L.statuses.concat(L.working.map(w => 'working on ' + w));
  U.status = 'a writer';
  const bare = s => s.replace(/ *[.!]$/, '');                                // it goes in the middle of a sentence, so it can't have its own ending
  const acts = Object.fromEntries(Object.entries(L.acts).map(([k, v]) => [bare(k), v]));
  function newStatus() { U.status = bare(bag('status', statuses)); return U.status; }
  const withStatus = line => { const act = acts[U.status]; return line.replace('{status}', (act ? `[${act}] ` : '') + U.status).replace(/(\. )(feel free)/, '$1[happy] $2'); };

  /* ------------------------------------------------------------------ the empty page */

  let fly = null;
  const home = {};
  const fresh = o => Object.assign(home, { t: 0, greeted: false, greet: .9, chat: 1e9, bug: 6, ask: 15, pitch: 1e9, update: 1e9, missed: 0, fed: 0, no: 0, ignored: 0, asked: false, pointed: false, left: false, still: 0, asleep: false, pokes: [], tugs: 0, scrolled: -99 }, o);

  const lost = location.hash === '#lost';                                   // see 404.html
  async function greet() {
    home.greeted = true; newStatus(); const my = U.run, curious = !U.weather.known, later = () => { if (curious) home.bug = home.ask = 1e9; };      // the rest of his day waits until he has asked about the weather
    if (lost && !home.found) {
      home.found = true; history.replaceState(null, '', location.pathname + location.search);
      const a = await say(L.lost, { picks: L.lostPicks, hold: 1e6, gap: .9 }); if (U.mode !== 'home') return;
      if (a === 0) { snd.start(); return void U.straightIn(); }
      if (a !== 1) return; later(); await say(L.lostNo);
    } else { later(); if (await say(withStatus(L.greeting), { hold: 2.2 }) === 'cut') await wait(4); }
    if (curious && my === U.run && U.mode === 'home') home.chat = home.t + .8;
  }

  /* small talk, straight after hello. he asks once, and he believes anything. the sky turns into whatever they say.
     he only looks it up if they've no idea and then they tell him to. if they've ever told him not to, he doesn't offer again */
  const TOLD = ['hot', 'rain', 'snow'];                                    // the answers in lines.js, in the same order. the one after them is "no idea"
  async function smallTalk() {
    const T = L.outside, { weather } = U, my = U.run, gone = () => my !== U.run || U.mode !== 'home'; home.chat = 1e9;
    const react = async line => { const up = gunn.set = { look: [0, -2] }; await wait(.8); if (gunn.set === up) gunn.set = null; if (!gone()) await say(line); };      // he looks up first, to see what they've done
    let a = await say(T.ask, { picks: T.answers, hold: 10 }); if (gone()) return;
    if (TOLD[a]) { weather.told(TOLD[a]); await react(T[TOLD[a]]); }
    if (a === TOLD.length && mem.check === 'no') await say(T.again);
    else if (a === TOLD.length) {
      a = await say(T.offer, { picks: T.offerPicks, hold: 15 }); if (gone()) return;
      if (a === 0) { const [kind] = await Promise.all([weather.check(), say(T.checking, { hold: .5 })]); if (gone()) return; await (kind ? react(fill(T.found, { weather: T.weather[kind] })) : say(T.notFound)); }
      if (a === 1) { mem.check = 'no'; remember(); await say(T.leave); }
    }
    if (a === 'late') await say(T.ignored);
    if (!gone()) { home.bug = home.t + 1.5; home.ask = home.t + 9.5; }
  }

  /* a bug wanders across the page, slowly enough to tap: it takes about twenty seconds to get across */
  function sendFly() {
    const { C, R } = U, top = R * .16, low = R * (U.small() ? .5 : .58);
    const side = Math.random() < .5, xs = [.2, .5, .75].map(v => (v + rand(-.1, .1)) * C), pts = [side ? [-12, rand(top, low)] : [C + 12, rand(top, low)]];
    if (Math.random() < .5) xs.reverse();
    xs.forEach(x => pts.push([clamp(x, 12, C - 14), rand(top, low)])); pts.push([Math.random() < .5 ? C + 14 : -14, rand(top, low * .8)]);
    const path = [[...pts[0], 0]]; let s = 0;
    for (let i = 0; i < pts.length - 1; i++) {                              // a smooth line through the points
      const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 1; k <= 24; k++) {
        const t = k / 24, q = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
        const x = q(0), y = q(1), l = path[path.length - 1]; s += hyp(x - l[0], y - l[1]); path.push([x, y, s]);
      }
    }
    fly = { kind: bag('kind', Object.keys(BUGS).filter(k => k !== 'aunty')), path, i: 0, s: 0, total: s, speed: clamp(s / 22, 12, 21), x: -99, y: -99, dir: 1, caught: false };
    feedBtn.hidden = false;
  }
  const reach = () => (TOUCH ? 15 : 11) + (U.has('glasses') ? 6 : 0);
  function tickFly(dt) {
    if (!fly || fly.caught) return;
    const f = fly; f.s += f.speed * (1 + .35 * Math.sin(U.clock * .8)) * dt * (tongue.on && f.wanted ? .15 : 1);   // it dawdles, then it hurries a little
    while (f.i < f.path.length - 2 && f.path[f.i + 1][2] < f.s) f.i++;
    const a = f.path[f.i], b = f.path[f.i + 1], t = clamp((f.s - a[2]) / (b[2] - a[2] || 1), 0, 1), l = hyp(b[0] - a[0], b[1] - a[1]) || 1, w = Math.sin(f.s * .2) * 3 * (CALM ? 0 : 1);
    f.x = lerp(a[0], b[0], t) - (b[1] - a[1]) / l * w; f.y = lerp(a[1], b[1], t) + (b[0] - a[0]) / l * w; if (Math.abs(b[0] - a[0]) > .3) f.dir = b[0] < a[0] ? -1 : 1;
    Object.assign(feedBtn.style, { left: X(f.x) + 'px', top: Y(f.y) + 'px' });
    if (f.s >= f.total) return flyGone();
    if (home.missed === 2 && f.s > f.total * .55 && !tongue.on && !voice.asking) { home.missed = 0; eat(true); }     // the third time, he does it himself
  }
  function flyGone() {
    fly = null; feedBtn.hidden = true; home.bug = home.t + rand(5, 8); home.missed++;
    if (home.t < home.ask - 1.5 || home.asked) mutter(next('missed', L.missedBug));
  }
  function eat(alone) {
    const f = fly; f.wanted = true;
    lick(f.x, f.y, {
      speed: mem.own.tongue ? 780 : 520, chase: () => f.caught ? null : f,
      got() {
        f.caught = true; fly = null; feedBtn.hidden = true; splat(f.x, f.y, rand(9, 12)); home.bug = home.t + rand(5, 8);
        if (!alone) { home.missed = 0; home.fed++; mem.fed++; remember(); }
        return (c, x, y) => U.drawBug(c, { kind: f.kind, x, y: y - 1, dir: f.dir }, 0);
      },
      back() {
        if (U.mode !== 'home') return;
        if (alone) mutter(L.gotItMyself);
        else if (home.fed === 1 && mem.fed < 3) mutter(L.fed[0]);
        else if (Math.random() < .75) mutter(fill(bag('fed', L.fed.slice(1)), { n: mem.fed, status: U.status }));
        else feel(gunn, 'munch', 1.2);
      },
    });
  }

  async function ask() {
    const line = home.no ? next('askAgain', L.askAgain) : home.ignored ? L.askIgnored : L.ask;
    home.asked = true; home.ask = 1e9;
    const a = await say(line, { picks: L.askYesNo, hold: 13 });
    if (U.mode !== 'home') return;
    if (a === 0) { await say(L.yes, { hold: .3 }); if (U.mode === 'home') U.games.start(); return; }
    if (a === 1) { home.no++; await say(next('no', L.no)); }
    if (a === 'late') home.ignored++;
    home.pitch = home.t + (a === 1 ? 2.5 : 5); home.ask = home.t + 42;
  }
  async function pitch(only) {
    home.pitch = 1e9;
    const a = await U.pitch.go(only);
    home.pitched = (home.pitched || 0) + 1;
    home.pitch = home.t + (a === 'cut' ? 5 : Math.max(5, 10 - home.pitched * .5));      // he waits a little less each time
  }

  U.modes.home = {
    tick(dt) {
      home.t += dt; home.still += dt; tickFly(dt);
      if (pond.moving) return;
      if (home.asleep) { if (home.still < 1) { home.asleep = false; gunn.rest = 'normal'; feel(gunn, 'shock', .5); wait(.4).then(() => mutter(L.wokeUp)); } else return; }
      if (!fly && !tongue.on && home.t >= home.bug && home.greeted) sendFly();
      if (voice.open || tongue.on || gunn.hop || U.pitch.busy) return;
      if (!home.greeted) { if (home.t >= (U.lettered ? home.greet : 2.6)) greet(); return; }
      if (home.t >= home.chat) return void smallTalk();
      if (fly && !home.pointed && fly.s > 26) { home.pointed = true; say(L.firstBug, { hold: 2.4 }); return; }
      if (fly && !fly.seen && fly.s > 28) { fly.seen = true; if (home.asked && Math.random() < .35) { mutter(bag('sees', L.seesBug)); return; } }
      if (home.t >= home.ask) return void ask();
      if (home.t >= home.pitch) return void pitch();
      if (home.still > 75 && !fly) { home.asleep = true; gunn.rest = 'asleep'; return; }
      if (home.t >= home.update) { home.update = home.t + rand(35, 50); newStatus(); say(withStatus('[normal] ' + L.update)); }
    },
    behind(c) { if (!pond.wet) drawThings(c); },
    front(c) { if (fly && !fly.caught) U.drawBug(c, fly); },
    down(x, y) {
      if (tongue.on || home.asleep || gunn.hop || pond.moving) return;
      if (fly && !fly.caught && hyp(fly.x - x, fly.y - y) < reach()) return eat();
      if (fly) { home.licks = (home.licks || 0) + 1; lick(x, y, { got: () => null, back: () => { if (home.licks % 2) mutter(next('licked', L.licked)); } }); return; }
      if (home.greeted) mutter(next('sky', L.sky));
    },
    aim: () => fly,
  };
  /* back to the corner. the water goes down first. says true if he got there, and nobody has called him somewhere else since */
  async function goHome(o) {
    const my = ++U.run; U.mode = 'home'; voice.hush(); U.stopTongue(); U.hud(null); sky.classList.remove('aiming');
    fresh(Object.assign({ greeted: true, asked: true, pointed: true, bug: 4, ask: 48, pitch: 3.2, update: 30 }, o));
    await U.closePage(); if (my !== U.run) return;
    await place.drain(); if (my !== U.run) return;
    await U.hopTo(gunn, U.corner, U.small() ? 2 : 3, U.small() ? .8 : 1.1, 24); return my === U.run;
  }
  U.goHome = goHome;

  /* things you've bought him that he can't wear. he keeps them in the corner, and he doesn't put anything on the plug */
  function drawThings(c) {
    let x = U.C - (mem.wear.hand ? 50 : 43); const mid = U.C / 2;
    KEEPSAKES.forEach(k => {
      if (!mem.own[k]) return; const g = sprite('icon-' + k, ICONS[k]); x -= g.width + 3; if (x < mid + 9 && x + g.width > mid - 9) x = Math.round(mid - 10 - g.width);
      if (x > 2) c.drawImage(U.paperEdge('kept-' + k, g), x - 1, U.ground() - g.height);
    });
  }

  /* ------------------------------------------------------------------ the plug. he'd rather you didn't */

  async function touchPlug() {
    if (U.mode !== 'home' || pond.moving || pond.wet || tongue.on || gunn.hop || home.asleep) return;
    home.still = 0; const n = home.tugs++; if (home.greeted === false) home.greeted = true;
    home.ask = Math.max(home.ask, home.t + 8);
    if (n < L.plug.length - 1) return void say(L.plug[n]);
    const a = await say(L.plug[L.plug.length - 1], { hold: .5 }); if (a !== 'cut' && U.mode === 'home') U.games.start();
  }

  /* ------------------------------------------------------------------ poking him */

  function poke() {
    home.still = 0;
    if (home.asleep || pond.moving) return;
    const m = U.modes[U.mode]; if (m && m.poke) return m.poke();
    if (tongue.on || gunn.hop) return;
    gunn.squeeze = .3; snd.tone(300, 520, .08, .03, 'triangle');
    home.pokes = home.pokes.filter(t => U.clock - t < 4).concat(U.clock);
    if (home.pokes.length >= 6) { home.pokes = []; feel(gunn, 'dizzy', 3); mutter(L.pokedTooMuch); return; }
    if (home.pokes.length > 1 && voice.open) { feel(gunn, 'tight', .7); return; }
    mutter(next('poked', L.poked));
  }

  /* ------------------------------------------------------------------ hands */

  const at = e => ({ x: cellX(e.clientX), y: cellY(e.clientY), mouse: e.pointerType === 'mouse' });
  addEventListener('pointermove', e => { U.pointer = at(e); home.still = 0; const m = U.modes[U.mode]; if (m && m.move) m.move(U.pointer.x, U.pointer.y, e); });
  /* while the water is on its way, a tap anywhere hurries it up */
  const hurry = () => { if (pond.moving && !U.paused) U.rush = 7; };
  sky.addEventListener('pointerdown', e => {
    home.still = 0; if (pond.moving) return hurry();
    if (e.button || e.target.closest('button,a,select')) return;
    const m = U.modes[U.mode]; if (!m || !m.down || (U.mode !== 'home' && e.target.closest('#page') && !m.overPage)) return;
    U.pointer = at(e); if (m.grabs) e.preventDefault(); m.down(U.pointer.x, U.pointer.y, e);
  });
  gunnBtn.onclick = e => { e.stopPropagation(); poke(); };
  plugBtn.onclick = e => { e.stopPropagation(); touchPlug(); };
  feedBtn.onclick = () => { if (fly && !fly.caught && !tongue.on) eat(); };
  addEventListener('wheel', () => { home.still = 0; if (U.mode === 'home' && !U.paused && !home.asleep && home.greeted && !pond.moving && home.t - home.scrolled > 25) { home.scrolled = home.t; mutter(L.scrolled); } }, { passive: true });
  document.documentElement.addEventListener('mouseleave', e => { if (e.clientY <= 0 && U.mode === 'home' && !U.paused && !pond.moving && !voice.asking && !home.left && home.t > 7) { home.left = true; mutter(L.leaving).then(a => { if (a !== 'cut') pitch('story'); }); } });
  const TITLE = document.title; let nag = 0;
  document.addEventListener('visibilitychange', () => { clearInterval(nag); if (!document.hidden) { document.title = TITLE; return; } let i = 0; const f = () => { document.title = L.tabAway[i++ % L.tabAway.length]; }; f(); nag = setInterval(f, 4000); });
  addEventListener('pointerdown', () => { U.keyboard = false; }, true);
  addEventListener('keydown', e => {
    if (e.key === 'Tab' || e.key.startsWith('Arrow')) U.keyboard = true;
    home.still = 0; if (U.paused || e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input,textarea,select')) return;
    if (pond.moving && /^(Escape|Enter| )$/.test(e.key)) { e.preventDefault(); return hurry(); }
    const m = U.modes[U.mode]; if (m && m.key) m.key(e);
  });
  $('#straight-in').onclick = () => { snd.start(); U.keyboard = true; U.straightIn(); };

  /* ------------------------------------------------------------------ every frame */

  let last = 0; const spots = new Map();
  /* the buttons over the canvas follow whatever they're buttons for */
  function follow(el, x, y, w, h, on = true) { const k = on ? [X(x), Y(y), w * U.P, h * U.P].map(Math.round).join() : ''; if (spots.get(el) === k) return; spots.set(el, k); el.hidden = !on; if (on) { const [l, t, a, b] = k.split(','); Object.assign(el.style, { left: l + 'px', top: t + 'px', width: a + 'px', height: b + 'px' }); } }
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || 0) * U.rate * U.rush; last = now;
    if (U.paused) return;                                                    // he's waiting for the manager to finish
    if (!pond.moving) U.rush = 1;
    U.clock += dt; U.tickWaits(dt); place.tick(dt);
    const m = U.modes[U.mode], p = U.pointer;
    gunn.aim = tongue.on ? tongue : (m && m.aim && m.aim()) || (p && p.mouse && !gunn.talk ? p : null);
    U.tickGunn(gunn, dt);
    if (!gunn.hop && (pond.wet || !pond.moving)) [gunn.x, gunn.y] = U.spot();
    if (m && m.tick) m.tick(dt);
    U.tickTongue(dt); U.tickSplats(dt); U.tickPops(dt); voice.tick(dt); U.tickBits(dt); U.tickPuffs(dt); U.shop.tickScheme(dt);
    if (U.shake > 0) { U.shake -= dt; sky.style.transform = U.shake > 0 && !CALM ? `translate(${Math.round(rand(-2, 2)) * U.P}px, ${Math.round(rand(-2, 2)) * U.P}px)` : ''; }
    const near = U.mode === 'home' && fly && p && hyp(fly.x - p.x, fly.y - p.y) < reach(); sky.classList.toggle('near', !!near);

    const c = U.ctx, cut = place.cutAt(); c.clearRect(0, 0, U.C, U.R);
    place.behind(c);
    if (m && m.behind) m.behind(c);
    if (cut !== null) { c.save(); c.beginPath(); c.rect(0, 0, U.C, cut); c.clip(); U.drawGunn(c, gunn, dt); c.restore(); } else U.drawGunn(c, gunn, dt);   // in the water you only see what's above it
    if (m && m.front) m.front(c);
    U.drawTongue(c); U.drawPuffs(c);
    U.bits.forEach(b => { c.fillStyle = PAL[b.c]; c.fillRect(Math.round(b.x), Math.round(b.y), 1, 1); });

    follow(gunnBtn, gunn.x + 6, gunn.y + (pond.swim ? 13 : 20), 32, cut === null ? 28 : Math.max(10, cut - gunn.y - 13), !gunn.hide);
    follow(plugBtn, U.C / 2 - 9, U.ground() - 9, 18, 15, U.mode === 'home' && !pond.wet && !pond.moving);
  }

  fresh(); U.size(); U.sit();
  addEventListener('resize', U.size);
  U.home = home; Object.defineProperty(U, 'fly', { get: () => fly }); U.sendFly = sendFly; U.ask = ask; U.doPitch = pitch; U.touchPlug = touchPlug;
  /* he comes up from below the page */
  gunn.y = U.R + 4; U.hopTo(gunn, U.corner, 1, .7, 20);
  if (U.straight) U.straightIn();
  setTimeout(() => snd.fetch(), 1200);                                      // the sound of the water, before anybody needs it
  requestAnimationFrame(t => { last = t; frame(t); });
})();
