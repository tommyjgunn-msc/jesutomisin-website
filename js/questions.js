/* General knowledge, forever. The questions in puzzles.js run out after a while, so gunn makes up the rest: sums, clocks,
   calendars, legs, and what other people call things. Every right answer is worked out here, so it's always right.
   gunn always says a bug. */
U.asks = (() => {
  'use strict';
  const { bag, shuffle, fill, fr, plus, less, frText, num } = U;

  /* ------------------------------------------------------------------ where are you ? the visitor's clock knows, roughly. nothing is asked for, and nothing leaves the page */

  /* a place is either a name out of puzzles.js or, for everywhere else, a country's two letters */
  const isCode = p => /^[A-Z]{2}$/.test(p), zonesOf = l => (l.getTimeZones ? l.getTimeZones() : l.timeZones) || [];
  const myZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
  /* the browser knows which country every clock belongs to, but you have to ask it one country at a time */
  function countryOf(zone) {
    const AZ = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], real = z => new Intl.DateTimeFormat('en', { timeZone: z }).resolvedOptions().timeZone;
    for (const same of [z => z === zone, z => real(z) === real(zone)]) for (const a of AZ) for (const b of AZ) { const l = new Intl.Locale(`und-${a}${b}`); if (zonesOf(l).some(same)) return l.region; }
    return '';
  }
  const guess = () => { try { const z = myZone(), c = PLACES[z] || countryOf(z); return c === 'US' ? 'the us' : c; } catch (e) { return ''; } };
  const bareName = c => ({ CD: 'dr congo', CG: 'congo' })[c] || new Intl.DisplayNames(['en'], { type: 'region', style: 'short' }).of(c).toLowerCase().replace(/\u2019/g, "'").replace(/&/g, 'and');
  const called = p => { if (!isCode(p)) return p; const n = bareName(p); return /^(netherlands|philippines|united|gambia|bahamas|maldives|comoros|dominican r|central african|isle|british|french s)|islands$|territories$/.test(n) ? 'the ' + n : n; };

  const NUMBERS = 'none one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
  const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  const FAMOUS = ['DE', 'FR', 'ES', 'GR', 'HU', 'FI', 'NL', 'EG', 'SE', 'NO', 'PL', 'CH', 'AT', 'HR', 'JP', 'CN', 'KR', 'MA', 'ET', 'IN', 'BR'];
  /* a clock's distance from the world's standard time, in minutes */
  const minute = () => Math.floor(Date.now() / 60000) * 60000;
  const ahead = (z, now = minute()) => { const p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: z, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(now).forEach(x => { p[x.type] = +x.value; }); return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - now) / 60000; };
  const start = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().slice(0, 3);

  /* questions about any country at all */
  function anywhere(code) {
    const A = ANYWHERE, out = [], l = new Intl.Locale('und-' + code), zones = zonesOf(l), zone = zones.includes(myZone()) ? myZone() : zones[0];
    const ask = (a, word, right, wrong, lang) => out.push({ q: fill(a.q, { place: bareName(code), word }), right, wrong, bug: a.bug, word, lang });
    const hours = m => { const h = Math.floor(m / 60), part = { 15: '1/4', 30: '1/2', 45: '3/4' }[m % 60]; return part ? h ? `${h} ${part} hours` : `${part} of an hour` : h === 1 ? 'an hour' : NUMBERS[h] + ' hours'; };
    const diff = d => d ? `${hours(Math.abs(d))} ${d > 0 ? 'later' : 'earlier'} than here` : 'the same time as here';
    if (zone) { const d = ahead('Africa/Lagos') - ahead(zone); ask(A.time, '', diff(d), d ? [diff(-d), diff(0)] : [diff(60), diff(-120)]); }
    const n = bareName(code).replace(/[^\p{L}]/gu, '').length; ask(A.letters, '', NUMBERS[n] || String(n), shuffle([-2, -1, 1, 2]).slice(0, 2).map(k => NUMBERS[n + k] || String(n + k)));
    /* the local words, if the browser knows the language */
    const lang = l.maximize().language, tag = `${lang}-${code}`;
    if (lang !== 'en' && Intl.DateTimeFormat.supportedLocalesOf([lang]).length && Intl.DisplayNames.supportedLocalesOf([lang]).length) {
      const w = dayWord(tag); ask(A.day, w.word, w.right, w.wrong.slice(0, 2), tag); const c = countryWord(tag, code); if (c) ask(A.country, c.word, c.right, c.wrong.slice(0, 2), tag);
    } else if (zone) { const d = DAYS.indexOf(new Intl.DateTimeFormat('en', { weekday: 'long', timeZone: zone }).format(minute()).toLowerCase()); ask(A.today, '', DAYS[d], [DAYS[(d + 6) % 7], DAYS[(d + 1) % 7]]); }
    return out;
  }
  function dayWord(tag) {
    const d = shuffle(DAYS.map((_, i) => i)), local = new Intl.DateTimeFormat(tag, { weekday: 'long', timeZone: 'UTC' });
    return { word: local.format(Date.UTC(2023, 0, 1 + d[0])).toLocaleLowerCase(tag), right: DAYS[d[0]], wrong: d.slice(1, 5).map(i => DAYS[i]) };       // the 1st of january 2023 was a sunday
  }
  function countryWord(tag, not) {
    const names = new Intl.DisplayNames([tag], { type: 'region' }), pick = shuffle(FAMOUS.filter(c => c !== not)), c = pick.find(c => start(names.of(c)) !== start(bareName(c)));       // nothing that already looks like english
    return c && { word: names.of(c).toLocaleLowerCase(tag), right: called(c), wrong: pick.filter(x => x !== c).slice(0, 4).map(called) };
  }

  /* ------------------------------------------------------------------ the ones he makes up. k is how far you've got: they get bigger */

  const pick = a => a[Math.floor(Math.random() * a.length)], int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const others = (right, list, n = 4) => [...new Set(list.map(String))].filter(x => x !== String(right)).slice(0, n);
  const part = k => { const d = int(2, Math.min(9, 4 + k)); return fr(int(1, d - 1), d); };
  const pair = k => { let a = part(k), b = part(k); for (let i = 0; i < 20 && a.d === b.d; i++) b = part(k); return [a, b]; };
  const sums = (a, b, right) => others(frText(right), [`${a.n + b.n}/${a.d + b.d}`, frText(fr(a.n * b.n, a.d * b.d)), frText(plus(right, fr(1, a.d * b.d))), frText(fr(a.n + b.n, a.d * b.d)), frText(plus(right, fr(1, 2)))]);
  const languages = () => ['fr', 'es', 'pt', 'de', 'it', 'nl', 'sw', 'yo', 'ha', 'ig', 'zu', 'af', 'tr', 'pl', 'id', 'fi', 'sv', 'hu', 'cy'].filter(l => Intl.DateTimeFormat.supportedLocalesOf([l]).length && Intl.DisplayNames.supportedLocalesOf([l]).length);
  const tongue = l => new Intl.DisplayNames(['en'], { type: 'language' }).of(l).toLowerCase();

  const M = MADE_UP, MAKE = {
    sum(k) { const [a, b] = pair(k), right = plus(a, b); return { q: fill(M.sum.q, { a: frText(a), b: frText(b) }), right: frText(right), wrong: sums(a, b, right) }; },
    debt(k) { const [a, b] = pair(k), right = plus(a, b); return { q: fill(M.debt.q, { a: frText(a), b: frText(b) }), right: frText(right), wrong: sums(a, b, right) }; },
    back(k) { let [a, b] = pair(k); if (num(a) < num(b)) [a, b] = [b, a]; const right = less(a, b); if (!right.n) return MAKE.debt(k); return { q: fill(M.back.q, { a: frText(a), b: frText(b) }), right: frText(right), wrong: others(frText(right), [frText(plus(a, b)), frText(fr(a.n * b.n, a.d * b.d)), frText(b), frText(a), frText(plus(right, fr(1, a.d * b.d)))]) }; },
    biggest(k) { const all = []; for (let i = 0; i < 60 && all.length < 5; i++) { const f = part(k + 3); if (!all.some(g => num(g) === num(f))) all.push(f); } all.sort((a, b) => num(b) - num(a)); return { q: M.biggest.q, right: frText(all[0]), wrong: all.slice(1).map(frText) }; },
    weekday(k) { const d = new Date(Date.UTC(int(k > 4 ? 1900 : 1960, 2025), int(0, 11), int(1, 28))), i = d.getUTCDay(); return { q: fill(M.weekday.q, { date: `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}` }), right: DAYS[i], wrong: shuffle(DAYS.filter((_, j) => j !== i)).slice(0, 4) }; },
    clock() {
      const now = minute(), here = ahead(myZone(), now), city = pick(Object.keys(CITIES).filter(c => ahead(CITIES[c], now) !== here)), off = ahead(CITIES[city], now);
      const at = m => { const t = new Date(now + (off + m) * 60000); return String(t.getUTCHours()).padStart(2, '0') + ':' + String(t.getUTCMinutes()).padStart(2, '0'); };
      return { q: fill(M.clock.q, { city }), right: at(0), wrong: others(at(0), [at(here - off), at(60), at(-60), at(120), at(-180)]) };
    },
    day() { const l = pick(languages()), w = dayWord(l); return Object.assign({ q: fill(M.day.q, { word: w.word, language: tongue(l) }), lang: l }, w); },
    country() { const l = pick(languages()), w = countryWord(l); return w ? Object.assign({ q: fill(M.country.q, { word: w.word, language: tongue(l) }), lang: l }, w) : MAKE.day(); },
    letters(k) { const s = pick(FICTION.concat(ESSAYS).filter(s => s.t.length > 14 + k)) || FICTION[0], n = s.t.replace(/[^\p{L}]/gu, '').length; return { q: fill(M.letters.q, { title: `"${s.t.replace(/\.$/, '')}"` }), right: String(n), wrong: shuffle([-3, -2, -1, 1, 2, 3]).slice(0, 4).map(x => String(n + x)) }; },
    legs(k) { const [a, b] = shuffle(Object.keys(LEGS)), x = int(2, 3 + k), y = int(2, 3 + k), n = x * LEGS[a] + y * LEGS[b]; return { q: fill(M.legs.q, { a: `${NUMBERS[Math.min(20, x)]} ${a}`, b: `${NUMBERS[Math.min(20, y)]} ${b}` }), right: String(n), wrong: shuffle([-4, -2, 2, 4, 6].filter(d => n + d > 0)).slice(0, 4).map(d => String(n + d)) }; },
  };
  const madeUp = k => {
    for (let i = 0; i < 8; i++) try { const id = bag('made', Object.keys(MAKE)), q = MAKE[id](k), all = [q.right].concat(q.wrong); if (q.wrong.length > 1 && new Set(all).size === all.length) return Object.assign({ bug: pick(M[id].bugs) }, q); } catch (e) { /* an old browser. ask something else */ }
    return bag('animals', QUESTIONS.animals);
  };

  /* ------------------------------------------------------------------ what comes next. about where you are first, then anything, forever */

  function starting(place) {
    let about = QUESTIONS[place]; if (!about) try { about = anywhere(place); } catch (e) { about = QUESTIONS.animals; }
    about = shuffle(about);
    return i => {
      const early = [about[0], null, about[1], about[2], null, about[3]][i], more = i < 6 ? 2 : i < 12 ? 3 : 4;
      let q = early || (i < 6 || Math.random() < .36 ? bag('bugq', BUG_QUESTIONS) : Math.random() < .22 ? bag('animals', QUESTIONS.animals) : madeUp(Math.max(0, i - 6)));
      return Object.assign({}, q, { wrong: shuffle(q.wrong).slice(0, q.right ? more : more + 1) });
    };
  }

  return { guess, called, isCode, countryOf, anywhere, starting, madeUp, MAKE, NUMBERS };
})();
