/* The shop. It's one tall picture: for you, above the water. for the frog, under it. for the frog's family, at the bottom.
   If gunn owns a snorkel, you can go down a bit further.
   What's on the shelves comes out of stuff.js. What he says about it is in lines.js, under "store", "scheme" and "money". */
U.shop = (() => {
  'use strict';
  const { $, make, clamp, lerp, CALM, mem, remember, wait, snd, gunn, fill, bag, voice, say, mutter, burst, place, cellX, cellY, page, fr, frText, frHTML, purse, hud, icon, toKeys } = U, L = LINES, T = L.store, M = L.scheme, D = L.money;

  /* ------------------------------------------------------------------ what time of year it is */

  const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  let hijri = null; try { hijri = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric' }); } catch (e) { /* an old browser. no ram */ }
  function inSeason(it, d = U.today()) {
    if (!it.when) return true;
    if (it.when === 'sallah') {                                            // it moves, so ask the calendar: the first days of dhu al-hijjah, up to the end of eid
      const p = hijri ? hijri.formatToParts(d) : [], n = t => +(p.find(x => x.type === t) || {}).value; return n('month') === 12 && n('day') <= 13;
    }
    const now = String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), [a, b] = it.when;
    return a <= b ? now >= a && now <= b : now >= a || now <= b;
  }
  /* how many days until you can buy it. 0 is today */
  const known = {};
  function daysTo(id) {
    if (!STOCK[id].when) return 0;
    const d = U.today(), key = id + d.toDateString(); if (key in known) return known[key];
    let n = 0; while (n < 400 && !inSeason(STOCK[id], d)) { d.setDate(d.getDate() + 1); n++; }
    return known[key] = n;
  }
  const dayIn = n => { const d = U.today(); d.setDate(d.getDate() + n); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };

  /* ------------------------------------------------------------------ the shelves */

  let bought = 0, idle = 0, treat = null, leave = null, told = {}, note = '';
  const isOn = id => id === 'accent' ? mem.wear.voice === 'accent' : !!WEAR[id] && mem.wear[WEAR[id].slot] === id;
  const went = () => say(bag('went', L.went));
  const out = (text, href, then = went) => { const a = make('a', '', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.onclick = then; return a; };
  const button = (text, fn, cls = 'lnk') => { const b = make('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };
  const cents = n => frHTML(fr(Math.round(n * 100), 100));

  function section(k, cls) {
    const s = make('section', cls), head = make('header'), nav = make('nav', 'jumps'); s.dataset.shelf = k; nav.setAttribute('aria-label', 'other shelves');
    Object.keys(T.shelves).filter(o => o !== k && (o !== 'site' || (mem.own.snorkel && mem.found))).forEach(o => nav.append(button(T.shelves[o], () => { idle = 0; jump(o); if (U.keyboard) toKeys(shelf(o)); })));
    head.append(make('h2', '', T.shelves[k]), nav); s.append(head); return s;
  }
  const shelf = k => $(`[data-shelf="${k}"]`, page);
  const jump = (k, how = CALM ? 'instant' : 'smooth') => { const s = shelf(k), to = s && k !== 'you' ? Math.max(0, s.offsetTop - (k === 'frog' ? 118 : 40)) : 0; page.scrollTo({ top: s && k === 'family' ? aboveHim(to) : to, behavior: how }); };
  /* his business is at the bottom, so on a short window his head is in front of it. this is how far down to go for all of it to be above him. whole: even if the top of it has to go */
  function aboveHim(to, whole) { const r = $('.biz', page).getBoundingClientRect(), top = r.top + page.scrollTop; return Math.max(to, Math.min(top + r.height - U.Y(gunn.y + U.headroom()) + 10, whole ? 1e6 : top - 64)); }

  /* above the water. one: the story he has picked out for you */
  function forYou(one) {
    const sec = section('you', 'above'), box = make('div', 'shelf'), books = make('ul', 'books'); sec.append(box); box.append(books);
    BOOKS.forEach(b => {
      const li = make('li'), cover = out('', b.u), img = make('img'), text = make('div'), price = make('p', 'usd', '$'); img.src = b.img; img.alt = ''; img.width = 104; img.height = 148; cover.append(img); cover.tabIndex = -1; cover.setAttribute('aria-hidden', 'true');
      price.insertAdjacentHTML('beforeend', cents(b.usd)); text.append(out(b.t, b.u), price); if (b.e) { const p = make('p', 'usd ebook'), cost = make('span', 'cost', '$'); cost.insertAdjacentHTML('beforeend', cents(b.e.usd)); p.append(out(T.ebook, b.e.u), cost); text.append(p); } li.append(cover, text); books.append(li);
    });
    [[T.fiction, FICTION], [T.essays, ESSAYS]].forEach(([title, list], i) => {
      const part = make('div', 'reads'), top = make('div', 'top'), ul = make('ul'), few = U.small() ? 5 : 99; top.append(make('h3', '', title)); if (!i) top.append(make('p', '', T.reads)); part.append(top, ul); box.append(part);
      list.forEach((s, n) => {
        const li = make('li'), at = make('p', 'at'); li.append(out(s.t, s.u, () => U.pitch.opened(s, 'story')), at);
        if (s.w) { const t = make('span', 'hour'); t.innerHTML = `${frHTML(U.pitch.HOUR(s.w))} ${T.hour}`; t.title = U.pitch.minsText(s.w); at.append(t); }
        at.append(make('span', '', s.at)); if (one && s.u === one.u) li.className = 'chosen'; li.hidden = n >= few; ul.append(li);
      });
      const hidden = list.length - few, more = () => { ul.querySelectorAll('[hidden]').forEach(li => { li.hidden = false; }); b.remove(); }, b = button(fill(T.more, { n: hidden }), () => { idle = 0; const first = $('[hidden] a', ul); more(); if (U.keyboard && first) first.focus({ preventScroll: true }); }, 'lnk more');
      if (hidden > 0) { part.append(b); if ($('.chosen[hidden]', ul)) more(); }
    });
    return sec;
  }

  /* under it. everything for the frog is on one shelf. what's only here for a while comes first, and what isn't here yet comes last */
  function forFrog() { const sec = section('frog', 'below'), ul = make('ul', 'goods'); sec.append(ul); stack(ul); return sec; }
  function stack(ul = $('.goods', page)) {
    const days = {}, rank = k => days[k] || (STOCK[k].when ? -1 : 0); Object.keys(STOCK).forEach(k => { days[k] = daysTo(k); });
    ul.replaceChildren(...Object.keys(STOCK).sort((a, b) => rank(a) - rank(b)).map(k => goods(k, days[k])));
  }
  function goods(id, days) {
    const it = STOCK[id], li = make('li'), stand = make('div', 'stand'), price = fr(...it.price); li.dataset.id = id;
    stand.append(icon(id, days && !mem.own[id] ? { flat: '#7ba3c6' } : { edge: true })); li.append(stand, make('b', '', it.name), make('span', '', it.note));
    if (it.from) { const s = make('small', '', T.from + ' '); s.append(it.from.u ? out(it.from.t, it.from.u) : it.from.t); li.append(s); }
    if (mem.own[id] && !it.again) {
      if (WEAR[id] || id === 'accent') { const [on, off] = it.wearWord || [T.wear, T.off], b = button(isOn(id) ? off : on, () => dress(id)); b.setAttribute('aria-label', `${b.textContent} ${it.name}`); li.append(b); } else li.append(make('em', '', T.kept));
    } else if (days) {                                                     // not in season: it stays on the shelf, and says when to come back
      li.className = 'away'; li.append(button(fill(T.back, { n: dayIn(days) }), () => { snd.no(); say(fill(T.locked, { n: it.called })); }, 'back'));
    } else { const b = button('', () => buy(id, stand), 'lnk buy'); b.innerHTML = `<u>${T.buy}</u>` + frHTML(price); b.setAttribute('aria-label', `buy ${it.name} for ${frText(price)}`); li.append(b); }
    return li;
  }

  /* at the bottom: the business, and what he owes you */
  function forFamily() { const sec = section('family', 'below family'); sec.append(make('div', 'biz'), make('div', 'biz')); family(sec); return sec; }
  function family(sec = shelf('family')) {
    if (!sec) return; const [one, two] = sec.querySelectorAll('.biz'), s = mem.scheme, owes = fr(...mem.owes), text = make('div');
    text.append(make('b', '', M.name), make('span', '', M.note));
    if (!s) text.append(button(M.give, invest), button(M.ask, explain)); else {
      const n = make('div', 'now'); n.innerHTML = grown(s.k); text.append(n, make('p', 'same', fill(M.small, { big: big(s.k), price: '1/2' })), button(M.take, takeOut), button(M.bring, bring)); if (note) text.append(make('q', '', note));
    }
    one.replaceChildren(icon('scheme', { edge: true }), text);
    two.hidden = !owes.n; if (!owes.n) return;
    const iou = make('div'), n = make('div', 'now'); n.innerHTML = frHTML(owes); iou.append(make('b', '', D.owes), n, button(D.askBack, askBack)); two.replaceChildren(icon('photo', { edge: true }), iou);
  }

  /* and under that, for people who listened when he said don't scroll down */
  function theSite() {
    const sec = section('site', 'below plain-site'), col = make('div', 'col'), N = L.normal, office = $('#slip .words'), copy = q => [...office.querySelectorAll(q)].map(e => e.cloneNode(true)), work = bag('nwork', L.working);
    $('h2', sec).textContent = 'jesutomisin ipinmoye'; sec.append(col);
    col.append(make('p', '', fill(N.is, { status: U.status })), ...N.text.map(t => make('p', '', fill(t, { work }))), ...copy('p:not(.ways-in, .thanks)'), ...copy('.ways-in'), ...copy('h3'), ...copy('ul')); return sec;
  }

  function draw(one) {
    const box = make('div', 'in'), back = make('div', 'print'); back.setAttribute('aria-hidden', 'true'); back.append(make('canvas'), make('canvas'));
    box.append(back, forYou(one), forFrog(), forFamily()); if (mem.own.snorkel) box.append(theSite());
    U.openPage('shop').append(box); painted = ''; paint(); if (watch) watch.disconnect(); watch = new ResizeObserver(paint); watch.observe(box);
  }
  /* the picture behind it is as long as whatever is on the shelves */
  let watch = null, painted = '', sky = '';
  function paint() {
    const box = $('.shop > .in'); if (!box) return;
    const at = [...box.querySelectorAll('section')].slice(1).map(s => s.offsetTop), tall = box.offsetHeight, key = [place.name, U.W, tall].concat(at).join(); if (key === painted) return; painted = key; sky = place.name;
    const [a, b] = $('.print', box).children; colour = place.scroll(a, b, at[0], tall, at.slice(1)); top();
  }
  /* the words at the top of the window have whatever colour is behind them, so what's on the shelves goes away under them. they're light when that's dark, and dark when it's light */
  let colour = null;
  const light = c => [.21, .72, .07].reduce((t, k, i) => t + k * (parseInt(c.substr(1 + i * 2, 2), 16) / 255) ** 2.2, 0);
  function top() { if (!colour) return; const c = colour(page.scrollTop + U.bar.offsetHeight / 2); U.bar.style.setProperty('--behind', c); U.bar.classList.toggle('under', light(c) < .18); }
  function untop() { colour = null; U.bar.style.removeProperty('--behind'); U.bar.classList.remove('under'); }

  /* ------------------------------------------------------------------ buying, wearing, eating */

  const again = id => { const b = id && $(`[data-id="${id}"] button`, page); if (b && U.keyboard) b.focus({ preventScroll: true }); };
  function buy(id, stand) {
    const it = STOCK[id], price = fr(...it.price); idle = 0;
    if (!purse.can(price)) { snd.no(); say(fill(T.cant, { price: frText(price), score: frText(purse.now) })); return; }
    const r = stand.firstChild.getBoundingClientRect(); purse.take(price); snd.good(); bought++;
    if (!it.again) { mem.own[id] = true; if (WEAR[id]) mem.wear[WEAR[id].slot] = id; else if (id === 'accent') mem.wear.voice = 'accent'; }
    remember(); stack(); again(id);
    if (id === 'snorkel' && !shelf('site')) $('.in', page).append(theSite());
    if (it.eat) treat = { id, x: cellX(r.left), y: cellY(r.top), t: 0, done: () => ate(id) }; else say(it.bought, { hold: 3.4 });
  }
  function dress(id) {
    const slot = id === 'accent' ? 'voice' : WEAR[id].slot, off = isOn(id); idle = 0;
    if (off) delete mem.wear[slot]; else mem.wear[slot] = id;
    remember(); stack(); again(id); say(off ? bag('off', T.tookOff) : bag('on', T.putOn));
  }
  function ate(id) {
    if (id === 'explosion') { snd.boom(); burst(gunn.x + 21, gunn.y + 30, 60, ['t', 'y', 'q', 'k', 'x'], 40); gunn.tint = 'soot'; gunn.tintT = 16; U.shake = .5; }
    if (id === 'pepper') { gunn.tint = 'red'; gunn.tintT = 7; }
    say(STOCK[id].bought, { hold: 3 });
  }

  /* ------------------------------------------------------------------ the business. he doubles your half by doubling both numbers. you can always have it back: it's still a half */

  let grow = 0;
  const big = k => `${2n ** BigInt(k)}/${2n ** BigInt(k + 1)}`;
  const grown = k => `<span class="fr"><span class="st"><u>${2n ** BigInt(k)}</u><u>${2n ** BigInt(k + 1)}</u></span></span>`;
  function tickScheme(dt) {
    const s = mem.scheme; if (!s || s.k > 29) return;
    if ((grow += dt) < 6 + s.k * .4) return;
    grow = 0; s.k++; remember(); const m = $('.biz .same', page); if (m) { m.previousSibling.innerHTML = grown(s.k); m.textContent = fill(M.small, { big: big(s.k), price: '1/2' }); snd.tick(); }
  }
  const reveal = () => { if ($('.biz', page)) page.scrollTo({ top: aboveHim(page.scrollTop, true), behavior: CALM ? 'instant' : 'smooth' }); };          // for when it has grown
  /* how it works, if you ask */
  async function explain() {
    idle = 0; const a = await say(M.how, { picks: [M.give, L.pitchNo], hold: 14 });
    if (a === 0) await invest(); if (a === 1) mutter(D.refused[0]);
  }
  async function invest() {
    idle = 0;
    if (mem.scheme) return say(fill(M.status, { big: big(mem.scheme.k) }));
    if (!purse.can(fr(1, 2))) { snd.no(); const a = await say(M.poor); if (U.mode === 'home') U.home.ask = Math.min(U.home.ask, U.home.t + 2); return a; }
    purse.take(fr(1, 2)); mem.scheme = { k: 0 }; grow = 4; remember(); snd.good(); family(); reveal(); return say(M.in);
  }
  async function takeOut() {
    idle = 0; if (!mem.scheme) return; const d = () => ({ big: big(mem.scheme.k) });
    if (await say(fill(M.sure, d()), { picks: M.surePicks }) !== 1) return mem.scheme && mutter(M.left);
    if (await say(M.paused, { picks: M.pausedPicks }) !== 1) return mem.scheme && mutter(M.left);
    const a = await say(M.gone, { picks: M.gonePicks }); if (a === 0) return mem.scheme && bring(); if (a !== 1) return mem.scheme && mutter(M.left);
    if (await say(M.shouting, { hold: .8 }) === 'cut' || !mem.scheme) return;
    const was = d(); purse.add(fr(1, 2)); mem.scheme = null; remember(); snd.good(); family(); say(fill(M.out, was));
  }
  async function bring() {
    idle = 0; const s = mem.scheme; if (s.k < 30) { s.k++; grow = 0; remember(); }                  // bringing people doubles it too
    const now = { big: big(s.k) }, text = fill(M.message, now); note = text; family(); note = ''; reveal();
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {        // some browsers only allow the old way
      const t = make('textarea'); t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(t); t.select();
      try { ok = document.execCommand('copy'); } catch (e2) { /* he'll say so */ } t.remove();
    }
    return say(ok ? fill(M.copied, now) : M.notCopied);
  }
  /* he said friday */
  function askBack() {
    idle = 0; const owes = fr(...mem.owes); if (!owes.n) return;
    if (U.today().getDay() !== 5) { snd.no(); return say(bag('excuse', D.excuses)); }
    mem.owes = ['0', '1']; purse.add(owes); snd.good(); family(); say(fill(D.paid, { owes: frText(owes) }));
  }

  /* ------------------------------------------------------------------ opening and closing */

  /* kept when they leave. if they didn't buy anything it comes with something for him to say about it.
     at: which shelf to start at. sent: the game has closed, so he has picked a story for them */
  async function visit(at = 'you', sent = false) {
    const was = U.mode; U.mode = 'shop'; voice.hush(); U.stopTongue(); U.clearSplats(); U.sky.classList.remove('aiming');
    await U.closePage(); await place.dive(false);
    bought = 0; idle = 0; told = {}; const one = sent ? U.pitch.choose(true) : null, found = mem.found;
    const left = new Promise(r => { leave = r; }); draw(one); hud({ stop: () => leave && leave(), stopText: T.done });
    if (one) toChosen(); else jump(at, 'instant');
    page.onscroll = () => { top(); look(); }; toKeys(one ? $('.chosen', page) : shelf(at)); greet(at, one);
    await left; leave = null; page.onscroll = null; if (watch) watch.disconnect(); untop();
    if (treat) { const t = treat; treat = null; gunn.open = false; t.done(); } else voice.hush();
    await U.closePage(); if (U.mode === 'shop') U.mode = was;
    return mem.found && !found ? L.upAgain : bought || sent ? '' : bag('nothing', T.boughtNothing);
  }
  const toChosen = () => page.scrollTo({ top: Math.max(0, $('.chosen', page).offsetTop - page.clientHeight * .4), behavior: 'instant' });
  async function greet(at, one) {
    if (one) {
      const a = await say(fill(bag('sent', L.sent), U.pitch.words(one)), { picks: [{ t: L.pitchOpen.story, href: one.u }, L.pitchNo], hold: 1e6 });
      if (a === 0) U.pitch.opened(one, 'story'); if (a === 1) say(bag('sentNo', L.sentNo)); return;
    }
    const now = purse.now, poor = !Object.keys(STOCK).some(k => !mem.own[k] && inSeason(STOCK[k]) && purse.can(fr(...STOCK[k].price)));
    const a = await say(fill(poor ? T.poor : T.open, { score: frText(now) }), at === 'you' && !poor ? { picks: [T.want], hold: 9 } : { hold: 4 }); if (a === 0) jump('frog');
  }
  /* what he says when you get to the bottom */
  function look() {
    idle = Math.min(idle, 8); const mid = page.scrollTop + page.clientHeight * .62, past = k => { const s = shelf(k); return s && !told[k] && s.offsetTop < mid; };
    if (past('site')) { if (voice.asking) return; told.site = told.family = true; if (!mem.found) { mem.found = true; remember(); say(L.under); } } else if (past('family') && !voice.asking) {
      told.family = true; if (page.scrollTop > 200) { if (mem.scheme) mutter(fill(M.status, { big: big(mem.scheme.k) })); else say(T.floor, { picks: [M.ask, L.pitchNo], hold: 12 }).then(a => { if (a === 0) explain(); if (a === 1) mutter(D.refused[0]); }); }
    }
  }
  U.modes.shop = {
    tick(dt) {
      if (sky && sky !== place.name && !page.hidden) paint();
      if (treat) { treat.t += dt / .55; gunn.open = treat.t > .55; if (treat.t >= 1) { const t = treat; treat = null; gunn.open = false; if (t.id !== 'nothing') gunn.gulp = .7; wait(.35).then(t.done); } return; }
      if (voice.open || U.pitch.busy || page.hidden) { idle = Math.min(idle, 4); return; }
      if ((idle += dt) > 15) { idle = 0; if (U.pitch.due()) U.pitch.money(); else U.pitch.go(); }
    },
    front(c) {
      if (!treat) return; const m = U.mouthOf(gunn), g = sprite('icon-' + treat.id, ICONS[treat.id]), t = clamp(treat.t, 0, 1), x = lerp(treat.x, m.x - g.width / 2, t), y = lerp(treat.y, m.y - g.height / 2, t) - Math.sin(t * Math.PI) * 26, s = t > .8 ? 1 - (t - .8) * 3 : 1;
      c.drawImage(g, Math.round(x + g.width * (1 - s) / 2), Math.round(y + g.height * (1 - s) / 2), Math.round(g.width * s), Math.round(g.height * s));
    },
    size() { if (page.hidden || !$('.shop > .in')) return; paint(); if (voice.asking && $('.chosen', page)) toChosen(); },
  };

  /* straight to the stories, for people who only came to read. index.html#stories does it too */
  async function straightIn() {
    if (U.mode === 'shop') return jump('you'); const my = ++U.run; voice.hush(); U.stopTongue(); hud(null); if (U.home) U.home.greeted = true;
    await U.closePage(); if (my !== U.run) return;
    if (U.pond.wet) await place.dive(false); else { const up = place.fill(); U.rush = 7; await up; }
    if (my !== U.run) return; const parting = await visit('you'); if (my !== U.run) return; if (await U.goHome() && parting) say(parting);
  }
  U.straightIn = straightIn; U.straight = /^#(stories|shop)$/.test(location.hash);

  return { visit, invest, takeOut, bring, askBack, tickScheme, inSeason, buy, family, worth: () => mem.scheme ? big(mem.scheme.k) : '1/2' };
})();
