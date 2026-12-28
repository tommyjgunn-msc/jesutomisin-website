/* Selling. He goes down LINES.pitches in order: a story, the book, the business, and sometimes his family's debts.
   He remembers where he stopped, so coming back tomorrow doesn't start him over.
   And money: how he behaves depends on how much of it you have. */
U.pitch = (() => {
  'use strict';
  const { mem, remember, fill, bag, voice, say, snd, gunn, rand, fr, plus, less, num, frText, purse, pay, wait } = U, L = LINES, D = L.money;

  const READS = FICTION.map(s => Object.assign({ kind: 'story' }, s)).concat(ESSAYS.map(s => Object.assign({ kind: 'essay' }, s)));
  const mins = w => Math.max(1, Math.round(w / 230));
  const minsText = w => w < 170 ? L.minute[0] : L.minute[mins(w)] || mins(w) + ' minutes';
  const HOUR = w => fr(mins(w), 60);                                       // what a story costs, in hours
  const start = Date.now();
  const timeOfDay = () => { const h = new Date().getHours(); return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'; };

  let story = null, busy = false, away = null;
  /* he stays on the same story for the three or four pitches that mention it, then finds another */
  const choose = fresh => { if (!story || fresh) story = bag('reads', READS.filter(s => s.hook)); return story; };
  const words = s => ({ title: `"${s.t.replace(/\.$/, '')}"`, hook: s.hook, mins: minsText(s.w), n: Math.max(2, Math.round((Date.now() - start) / 60000)), time: timeOfDay(), status: U.status });

  /* says the next thing on the list. gives back 'yes', 'no', 'late', or 'cut' if something interrupted him */
  async function go(only) {
    if (busy || voice.asking) return 'cut';
    busy = true;
    const list = L.pitches, loop = list.findIndex(p => p.loop);
    if (mem.pitch >= list.length) mem.pitch = loop;
    let i = mem.pitch;
    if (only) { const k = list.findIndex((p, j) => p.about === only && (j >= mem.pitch || only === 'debt')); i = k < 0 ? list.findIndex(p => p.about === only) : k; }
    const mine = U.shop, inIt = mem.scheme && list[i].about === 'money';
    if (inIt) {                                                             // he already has your money, so now it's about your friends
      if (!only) { mem.pitch = i + 1; remember(); }
      const a = await say(fill(L.invested, { big: mine.worth() }), { picks: [L.scheme.bring, L.scheme.take, L.pitchNo], hold: 12 }); busy = false;
      if (a === 0) await mine.bring(); if (a === 1) await mine.takeOut();
      return a === 'cut' || a === 'late' ? a : a === 2 ? 'no' : 'yes';
    }
    const p = list[i], s = choose(p.about === 'story' || p.about === 'debt'), d = words(s), selling = p.about === 'debt' ? 'story' : p.about;
    if (!only) { mem.pitch = i + 1; remember(); }
    const href = selling === 'story' ? s.u : selling === 'book' ? ANTS_BOOK : null;
    const picks = p.picks || [href ? { t: L.pitchOpen[selling], href } : L.pitchOpen[selling], L.pitchNo];
    const a = await say(p.say.map(x => fill(x, d)), { picks, hold: 13, gap: 1.1 });
    busy = false;
    if (a === 'cut') return 'cut';
    if (a === 0) {
      if (selling === 'money') { if (p.yes) await say(fill(p.yes, d), { picks: [L.pitchOpen.money, L.pitchNo], hold: 12 }).then(b => b === 0 ? U.shop.invest() : b === 1 && say(fill(p.no, d))); else await U.shop.invest(); return 'yes'; }
      opened(s, selling); return 'yes';
    }
    if (a === 1) { await say(fill(p.no, d)); if (p.next) return go(); return 'no'; }
    return 'late';
  }

  /* he times you */
  function opened(s, kind) {
    snd.good(); away = kind === 'story' && s.w ? { s, at: Date.now() } : null;
    say(bag('went', L.went));
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || !away) return;
    const secs = Math.round((Date.now() - away.at) / 1000), { s } = away; away = null;
    if (secs < 4) return;
    wait(.8).then(() => { if (!voice.asking) say(secs < mins(s.w) * 60 * .4 ? fill(L.backTooFast, { secs, mins: minsText(s.w) }) : L.backSlow); });
  });

  /* one line, no questions: for when there's a game going on */
  const ad = () => fill(mem.scheme ? bag('adsIn', L.ads.concat(L.adIn)) : bag('ads', L.ads.concat(L.adOut)), Object.assign(words(choose(true)), { big: mem.scheme ? U.shop.worth() : '' }));

  /* ------------------------------------------------------------------ your money. under 1 he pities you. under 5 he begs. under 15 it was his all along. after that he's desperate, and he borrows it */

  let last = 0;
  const due = () => !busy && !voice.asking && U.clock - last > 45 && (purse.now.n > 0n || U.clock > 90);
  const near = (v, d) => fr(Math.max(1, Math.round(v * d)), d);             // v, as a tidy fraction over d
  /* the number at the bottom believes him, for a little while */
  let lies = 0;
  function lie(f) { const mine = ++lies; purse.lie = f; U.showHud(); wait(10).then(() => { if (mine === lies) { purse.lie = null; U.showHud(); } }); }
  async function money() {
    if (busy || voice.asking) return 'cut';
    busy = true; last = U.clock; const have = purse.now, v = num(have), kind = v < 1 ? 'none' : v < 5 ? 'some' : v < 15 ? 'plenty' : 'rich';
    let one = bag('money-' + kind, D[kind]); if (one.again && mem.owes[0] === '0') one = D.rich.find(o => o.borrow && !o.again);
    const m = one.say ? one : { say: one, ask: kind === 'some' }, d = 2 + Math.floor(rand(0, 4));
    const ask = near(kind === 'some' ? rand(.2, .5) * Math.min(v, 2) : v * rand(.08, .16), d), fake = near(v * rand(.2, .45), d + 1), t = { score: frText(have), ask: frText(ask), left: frText(less(have, ask)), fake: frText(fake) };
    if (m.borrow) { pay(ask, gunn.x + 21, gunn.y + 6, '-'); mem.owes = (f => [String(f.n), String(f.d)])(plus(fr(...mem.owes), ask)); remember(); snd.lost(); U.shop.family(); }
    if (m.lie) lie(fake);
    const a = await say(fill(m.say, t), m.ask ? { picks: [fill(D.give, t), kind === 'plenty' ? D.deny : D.no], hold: 13 } : { hold: 2.4 }); busy = false;
    if (!m.ask) return a === 'cut' ? 'cut' : 'late';
    if (a === 0) { if (!purse.can(ask)) return 'late'; pay(ask, gunn.x + 21, gunn.y + 6, '-'); snd.good(); await say(bag('gave', D.gave)); return 'yes'; }
    if (a === 1) { await say(kind === 'plenty' ? bag('denied', D.denied) : fill(bag('refused', D.refused), t)); return 'no'; }
    return a;
  }

  return { go, ad, money, due, choose, words, READS, HOUR, minsText, opened, get busy() { return busy; } };
})();
