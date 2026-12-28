/* The button that's always at the top: "speak to the manager". The manager is jesutomisin.
   His details are written in index.html, under "the manager's office". What gunn says about it is in lines.js, under "manager". */
(() => {
  'use strict';
  const { $, CALM, bag, snd, gunn, headroom, wearing } = U, L = LINES.manager;
  const slip = $('#slip'), says = $('.witness p', slip), cv = $('.witness canvas', slip), c = cv.getContext('2d');
  /* the game stops while you're in there. he comes in with you, to hear what you say about him */
  const him = { x: 0, y: 0, rest: 'nervous', mood: null, moodT: 0, since: 0, look: [0, 0], blink: 2, t: 0, gulp: 0, talk: false, open: false, hop: null, tint: '', tintT: 0, spill: 9, set: null };
  let text = '', moods = [], n = 0, last = 0, wait = 0;
  function speak(line) {
    moods = []; text = '';
    line.split(/(\[[a-z]+\])/).forEach(p => { const m = /^\[([a-z]+)\]$/.exec(p); if (m) moods.push([text.length, m[1]]); else text += !text || text.endsWith(' ') ? p.trimStart() : p; });
    n = CALM ? text.length : 0; says.textContent = ''; says.setAttribute('aria-label', text);
  }
  function tick(now) {
    if (!slip.open) return; requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; him.t += dt; if ((him.blink -= dt) < -.13) him.blink = 2 + Math.random() * 3;
    if (n < text.length && (wait -= dt) < 0) { n = Math.min(text.length, n + dt * 42 * (/[.?!]/.test(text[Math.floor(n) - 1]) && text[Math.floor(n)] === ' ' ? .14 : 1)); says.textContent = text.slice(0, Math.floor(n)); }
    him.talk = n < text.length && wait < 0; while (moods.length && n >= moods[0][0]) { him.mood = moods.shift()[1]; him.since = him.t; }
    c.clearRect(0, 0, 48, 48); const puffs = U.puffs.length, plug = him.plug; him.spill = 9; U.drawGunn(c, him, dt); U.puffs.length = puffs; him.plug = plug;
  }
  function open() {
    if (slip.open) return;
    U.paused = true; snd.paper(); slip.showModal(); if (!U.keyboard) slip.focus(); slip.scrollTop = 0;
    wait = .5; speak(bag('manager', L.says)); last = performance.now(); requestAnimationFrame(tick);
  }
  /* whatever he was in the middle of saying, he goes on saying it */
  slip.addEventListener('close', () => { U.paused = false; U.home.still = 0; });
  slip.addEventListener('click', e => { if (e.target === slip) slip.close(); });                     // a click outside the paper
  $('#manager').onclick = open; $('#never-mind').onclick = () => slip.close();
  U.manager = { open, slip };
})();
