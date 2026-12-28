/* Every drawing, as text or as simple shapes. One character is one pixel.
   gunn's greens and the bug gold come off the cover of "how to get rid of ants".
   The blues are one blue, the one old japanese printers got from berlin, with more or less water in it.
   The plug is the same red that the sky goes in the evening. */

const PAL = {
  k: '#1f2a24', d: '#41634f', g: '#6f9f7b', l: '#93c199', h: '#c3e0bd', // ink and frog greens
  c: '#f1ecd2', s: '#d3cda3',                                           // belly
  y: '#d8b23c', o: '#a47c20', q: '#f0d888',                             // gold: guts, wings, brass
  w: '#fffdf7', t: '#b3202a', u: '#7a1119', m: '#4a0d14', p: '#d9606a', // white, reds, mouth
  r: '#ee9c8e', R: '#d5463c',                                           // blush, and too much pepper
  a: '#dfe5df', b: '#a9b8ae',                                           // fly wings, steel
  B: '#1b4a80', D: '#0e2347', L: '#7ba3c6', T: '#b5d0e2',               // pond, tears
  n: '#7a4a2b', N: '#4d2d1a', e: '#c98b4e', E: '#f2c27d',               // wood, bread, skin of things
  G: '#2f7d4f', x: '#5b655f', X: '#39433d', v: '#7a4fa3',               // flag green, greys, purple
  V: '#d2472c', U: '#93291a',                                           // the plug
};

/* ------------------------------------------------------------------ gunn
   he is built from parts every time, so his face, his arms and what he has on can all change separately */

const GUNN_W = 48, GUNN_H = 48;             // the box he is drawn in. he stands on its bottom edge, a little to the left, because he's right-handed
const GUNN_CX = 21.5;

const EYE_BALL = ['...www...', '.wwwwwww.', '.wwwwwww.', 'wwwwwwwww', 'wwwwwwwww', 'wwwwwwwww', '.wwwwwww.', '.wwwwwww.', '...www...'];
const PUPILS = {
  dot: ['kk', 'kk'],
  small: ['.kk.', 'kwkk', 'kkkk', '.kk.'],
  normal: ['.kkk.', 'kwwkk', 'kwwkk', 'kkkkk', 'kkkwk', '.kkk.'],
  big: ['..kkk..', '.kwwkk.', 'kwwwkkk', 'kwwkkkk', 'kkkkkwk', '.kkkww.', '..kkk..'],
  heart: ['.tt.tt.', 'tpttttt', 'ttttttt', 'ttttttt', '.ttttt.', '..ttt..', '...t...'],
  money: ['...k...', '...k...', '...k...', 'kkkkkkk', '..kk...', '...k...', '...kk..'],     // a half
};
const EYE_SHUT = {
  happy: ['...kkk...', '.kk...kk.', 'k.......k'],
  shut: ['k.......k', '.kk...kk.', '...kkk...'],
  flat: ['kkkkkkkkk'],
  tight: ['kk.......', '..kkk....', '.....kkk.', '..kkk....', 'kk.......'],
  dead: ['kk...kk', '.kk.kk.', '..kkk..', '.kk.kk.', 'kk...kk'],
};
const MOUTHS = {
  smile: ['k.....k', '.kkkkk.'],
  cat: ['k...k...k', '.kkk.kkk.'],
  grin: ['kkkkkkkkkkk', 'kwwwwwwwwwk', '.kmmmmmmmk.', '..kmtttmk..', '...kkkkk...'],
  open: ['.kkkkkk.', 'kmmmmmmk', 'kmttttmk', '.kkkkkk.'],
  o: ['.kkk.', 'kmmmk', 'kmmmk', '.kkk.'],
  flat: ['kkkkkkk'],
  smirk: ['......kk', '.....k..', 'kkkkk...'],
  frown: ['.kkkkk.', 'k.....k'],
  pout: ['..kkk..', '.k...k.', '..kkk..'],
  wavy: ['.kk..kk..', 'k..kk..kk'],
  grit: ['kkkkkkkkkkk', 'kwkwwkwwkwk', 'kkkkkkkkkkk', 'kwkwwkwwkwk', '.kkkkkkkkk.'],
  wail: ['..kkkkkkk..', '.kmmmmmmmk.', 'kmmmmmmmmmk', 'kmmtttttmmk', 'kmtttttttmk', '.kkk...kkk.'],
  munch: ['.kkkkk.', 'k.....k', '.k...k.'],
  maw: ['...kkkkkkkkk...', '.kkmmmmmmmmmkk.', 'kmmmmmmmmmmmmmk', 'kmmmmmmmmmmmmmk', 'kmmmtttttttmmmk', '.kmtttttttttmk.', '..kkkkkkkkkkk..'],
  tiny: ['kkk'],
  yawn: ['...kkkk...', '.kkmmmmkk.', 'kmmmmmmmmk', 'kmmmmmmmmk', 'kmmttttmmk', '.kmttttmk.', '..kkkkkk..'],
};

/* where his hands go, measured from the middle of his body: [left, right], and whether they pass in front of his face */
const ARMS = {
  rest: [[-7, 2.2], [7, 2.2]],
  belly: [[-3, 1.6], [3, 1.6]],
  clasp: [[-1.3, -1.6], [1.3, -1.6]],
  up: [[-13.5, -8], [13.5, -8], 1],
  up2: [[-14.5, -10], [14.5, -10], 1],
  wave: [[-7, 2.2], [14.5, -8], 1],
  wave2: [[-7, 2.2], [12.6, -10], 1],
  hips: [[-7.4, .8], [7.4, .8]],
  point: [[-13.5, -1.4], [7, 2.2]],
  shrug: [[-11.5, -2.4], [11.5, -2.4]],
  cheeks: [[-10, -8.4], [10, -8.4], 1],
  chin: [[-7, 2.2], [3.4, -5.4], 1],
  hold: [[-4, -.4], [4, -.4]],
  hand: [[-7, 2.2], [10.6, -1.6]],          // for carrying something
  flap: [[-12, 1], [12, 1]],
};

/* one feeling each. everything has a default, so a feeling only says what is different */
const MOODS = {
  normal: {},
  happy: { eyes: 'happy', mouth: 'smile', blush: 2 },
  excited: { pup: 'big', mouth: 'grin', arms: 'up', blush: 2, move: 'hop' },
  hello: { mouth: 'grin', arms: 'wave', blush: 2, move: 'wave' },
  love: { pup: 'heart', mouth: 'cat', arms: 'cheeks', blush: 2, move: 'sway', extra: 'hearts' },
  greedy: { pup: 'money', ball: 'y', mouth: 'grin', arms: 'belly', extra: 'drool' },
  hungry: { pup: 'big', mouth: 'open', arms: 'belly', extra: 'drool' },
  smug: { lid: 4, mouth: 'smirk', arms: 'hips' },
  proud: { eyes: 'happy', mouth: 'cat', arms: 'hips', blush: 1, extra: 'shine' },
  bored: { lid: 4, mouth: 'flat', look: [0, 1] },
  suspicious: { lid: 4, under: 2, mouth: 'pout', look: [2, 0] },
  thinking: { mouth: 'tiny', arms: 'chin', look: [2, -2] },
  shrug: { mouth: 'flat', arms: 'shrug', look: [1, -1] },
  shock: { pup: 'dot', mouth: 'o', arms: 'up', move: 'jolt', sq: -2, blush: 0 },
  nervous: { pup: 'small', mouth: 'wavy', arms: 'clasp', move: 'shake', extra: 'sweat', look: [2, 0] },
  sad: { lid: 2, slant: -1, pup: 'big', mouth: 'frown', sq: 1, blush: 0 },
  pleading: { pup: 'big', wet: 1, slant: -1, lid: 1, mouth: 'wavy', arms: 'clasp', blush: 2, move: 'tremble' },
  crying: { eyes: 'shut', mouth: 'wail', arms: 'clasp', extra: 'tears', blush: 2, move: 'sob', sq: 1 },
  sulking: { lid: 3, slant: 1, mouth: 'pout', look: [-3, 1], puff: 1, arms: 'hips' },
  angry: { lid: 3, slant: 1, pup: 'small', mouth: 'grit', arms: 'hips', extra: 'steam', move: 'shake', blush: 0 },
  tight: { eyes: 'tight', mouth: 'wavy', arms: 'cheeks', move: 'shake' },
  asleep: { eyes: 'shut', mouth: 'tiny', extra: 'zzz', sq: 1, arms: 'belly' },
  yawn: { eyes: 'shut', mouth: 'yawn', arms: 'cheeks' },
  munch: { eyes: 'happy', mouth: 'munch', arms: 'belly', puff: 2, blush: 2, move: 'chew' },
  dizzy: { eyes: 'dead', mouth: 'wavy', move: 'sway' },
  spicy: { eyes: 'tight', mouth: 'wail', arms: 'flap', tint: 'red', extra: 'steam', move: 'shake' },
};

const GUNN_BASE = { ball: 'w', pup: 'normal', eyes: '', mouth: 'smile', arms: 'rest', blush: 1, lid: 0, under: 0, slant: 0, look: [0, 0], sq: 0, puff: 0, tint: '', wet: 0, frame: 0, back: false, wear: {}, only: '' };

function gunnGrid(o) {
  const s = Object.assign({}, GUNN_BASE, o), W = GUNN_W, H = GUNN_H, CX = GUNN_CX, base = H - 1;
  const g = Array.from({ length: H }, () => Array(W).fill('.'));
  const E = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (y >= 0 && y < H && x >= 0 && x < W) g[y][x] = c; };
  const paint = (inn, shade, line = 'k') => {
    const over = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (inn(x, y)) over.push([x, y, shade(x, y)]);
      else if (line && (inn(x - 1, y) || inn(x + 1, y) || inn(x, y - 1) || inn(x, y + 1))) over.push([x, y, line]);
    }
    over.forEach(([x, y, c]) => { if (c) g[y][x] = c; });
  };
  const stamp = (rows, cx, y0, flip) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') put(Math.round(cx - r.length / 2 + .49) + (flip ? r.length - 1 - i : i), y0 + j, c); }));
  const limb = (x0, y0, x1, y1, r) => (x, y) => { const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r; };
  const wear = s.wear, W_ = typeof WEAR === 'undefined' ? {} : WEAR;
  const each = (slot, fn) => { const k = wear[slot]; if (k && W_[k]) fn(W_[k]); };

  /* sizes. a squash of 1 is flatter and wider, -2 is stretched */
  const q = s.sq, bc = base - 5.4 + q * .4, bx = 5.6 + q * .3, by = 4.6 - q * .5;
  const hc = base - 14.4 + q * 1.1, hx = 12.6 + q * .5, hy = 7 - q * .35;
  const ex = 7.5, ey = Math.round(hc - 5), er = 5.2;
  const joint = [bc - 2.4, hc, ey];

  /* feet, then the body */
  [-1, 1].forEach(m => paint((x, y) => y < base && E(x, y, CX + m * (bx - .3 + (q > 0 ? 1 : 0)), base - 1.3, 3.5, 1.7), (x, y) => y > base - 2 ? 'g' : 'l'));
  each('feet', w => w.draw && w.draw({ put, paint, E, stamp, CX, base, bx, bc }));
  const body = (x, y) => y < base && E(x, y, CX, bc, bx, by);
  const skin = (x, y) => E(x, y, CX, bc + .9, bx - 1.7, by - .7) && !s.back ? (y > bc + 2.6 ? 's' : 'c') : x < CX - bx + 2 ? 'h' : 'l';
  paint(body, (x, y) => skin(x, y));
  ['legs', 'body', 'waist'].forEach(slot => each(slot, w => w.cloth && paint((x, y) => body(x, y) && w.cloth(x, y, { CX, bc, by, bx, base }), (x, y) => w.cloth(x, y, { CX, bc, by, bx, base }), '')));
  each('feet', w => w.over && w.over({ put, paint, E, stamp, CX, base, bx, bc }));
  each('robe', w => w.draw({ put, paint, E, stamp, limb, CX, base, bx, bc, by, arms: s.arms }));

  /* arms. behind the head unless they're up at his face */
  const pose = ARMS[s.arms] || ARMS.rest, sleeve = wear.robe ? W_[wear.robe] : wear.body ? W_[wear.body] : null;
  const arm = m => {
    const [tx, ty] = pose[m < 0 ? 0 : 1], sx = CX + m * (bx - .8), sy = bc - 2.2, hxx = CX + tx, hyy = bc + ty;
    const inn = s.arms === 'hips' ? (x, y) => limb(sx, sy, CX + m * 9.6, bc - .8, 1.5)(x, y) || limb(CX + m * 9.6, bc - .8, CX + m * 6.4, bc + 1.6, 1.4)(x, y) : limb(sx, sy, hxx, hyy, 1.6);
    paint(inn, (x, y) => sleeve && sleeve.sleeve && Math.hypot(x - hxx, y - hyy) > 2.1 ? sleeve.sleeve : 'l');
    return [hxx, hyy];
  };
  let hands = [];
  const drawArms = () => { hands = [arm(-1), arm(1)]; };
  if (!pose[2]) drawArms();
  each('neck', w => w.under && w.under({ put, paint, E, stamp, CX, base, bc, hc, hy }));

  /* head */
  const pf = s.puff, head = (x, y) => E(x, y, CX, hc, hx - .8, hy) || E(x, y, CX, hc + 1.5, hx + (pf > 1 ? 1.2 : pf ? .6 : 0), hy - 1.7) || E(x, y, CX - ex, ey, er, er) || E(x, y, CX + ex, ey, er, er);
  paint(head, (x, y) => !head(x, y + 1) || (!head(x, y + 2) && y > hc) ? 'g' : !head(x, y - 1) || !head(x - 1, y - 1) ? 'h' : 'l');

  if (s.back) {
    [[-5, -1], [2, 2], [7, -2], [-9, 2], [-1, -4]].forEach(([x, y]) => { put(CX + x, hc + y, 'g'); put(CX + x + 1, hc + y, 'g'); put(CX + x, hc + y + 1, 'g'); put(CX + x + 1, hc + y + 1, 'g'); });
  } else {
    if (s.blush) [-1, 1].forEach(m => { for (let i = 0; i < 2 + s.blush; i++) for (let j = 0; j < 2; j++) put(CX + m * (hx - 1.6 - i), hc + 1 + j, 'r'); });

    /* eyes: ball, pupil, lids */
    [-1, 1].forEach(m => {
      const cx = CX + m * ex, x0 = cx - 4, y0 = ey - 4, shut = EYE_SHUT[s.eyes];
      if (shut) { stamp(shut, cx, ey - (shut.length >> 1) + (s.eyes === 'happy' ? 0 : 1), m > 0 && s.eyes === 'tight'); return; }
      const inside = (x, y) => (EYE_BALL[y - y0] || '')[x - x0] === 'w';
      const p = PUPILS[s.pup] || PUPILS.normal, pw = p[0].length, room = Math.max(0, Math.round((9 - pw) / 2));
      const lx = Math.max(-room, Math.min(room, s.look[0])), ly = Math.max(-room, Math.min(room, s.look[1]));
      for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) if (EYE_BALL[j][i] === 'w') put(x0 + i, y0 + j, s.ball);
      p.forEach((r, j) => [...r].forEach((c, i) => { const x = Math.round(cx - pw / 2 + .49) + i + lx, y = Math.round(ey - p.length / 2 + .49) + j + ly; if (c !== '.' && inside(x, y)) put(x, y, c); }));
      if (s.wet) for (let i = 0; i < 9; i++) { const y = y0 + 7 + ((i + s.frame) % 4 < 2 ? 0 : 1); for (let yy = y; yy < y0 + 9; yy++) if (inside(x0 + i, yy)) put(x0 + i, yy, 'T'); }
      for (let i = 0; i < 9; i++) {
        const inner = m < 0 ? i : 8 - i;                                    // 8 is the side by his nose
        let l = s.lid;
        if (l || s.slant) l += s.slant > 0 ? Math.round((inner - 3) * .5) : s.slant < 0 ? Math.round((5 - inner) * .45) : 0;
        for (let j = 0; j < 9; j++) if (inside(x0 + i, y0 + j)) { if (j < l) put(x0 + i, y0 + j, j === l - 1 ? 'k' : 'l'); if (j > 8 - s.under) put(x0 + i, y0 + j, j === 9 - s.under ? 'k' : 'l'); }
      }
    });

    /* mouth */
    const mo = MOUTHS[s.mouth] || MOUTHS.smile;
    stamp(mo, CX, Math.round(hc + (mo.length > 5 ? 0 : mo.length > 3 ? .6 : 1.6)));
  }

  if (s.tint === 'red') for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (y < hc + hy) g[y][x] = { l: 'R', h: 'r', g: 't', r: 't' }[g[y][x]] || g[y][x];
  if (s.tint === 'soot') for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g[y][x] = { l: 'x', h: 'b', g: 'X', r: 'x', c: 'b', s: 'x' }[g[y][x]] || g[y][x];

  /* a bedsheet over all of him, with two holes cut in it */
  const ghost = () => {
    const eye = (x, y) => E(x, y, CX - ex, ey, 4.6, 4.6) || E(x, y, CX + ex, ey, 4.6, 4.6);
    const cloth = (x, y) => head(x, y) || (y > hc && y < base - ((Math.floor(x) >> 1) % 2) && Math.abs(x - CX) < 11 + (y - hc) * .16);
    const keep = g.map(r => r.slice());
    paint(cloth, (x, y) => eye(x, y) ? keep[y][x] : !cloth(x, y + 2) || (x + y) % 9 === 0 && y > hc + 4 ? 's' : 'w');
  };
  const get = (x, y) => (g[Math.round(y)] || [])[Math.round(x)] || '.';
  const at = { put, get, paint, E, stamp, limb, ghost, CX, base, bx, by, bc, hc, hx, hy, ex, ey, er, back: s.back, frame: s.frame };
  if (!s.back) each('skin', w => w.draw(at));
  each('neck', w => w.draw && w.draw(at));
  if (!s.back) each('eyes', w => w.draw(at));
  if (!s.back) each('mask', w => w.draw(at));
  each('head', w => w.draw(at));
  each('bloom', w => w.draw(at));
  if (pose[2]) drawArms();
  each('feet', w => w.late && w.late(at));
  at.hands = hands;
  each('hand', w => w.draw(at));
  each('cover', w => w.draw(at));

  /* what is coming out of him */
  if (!s.back) {
    const f = s.frame;
    if (s.extra === 'tears') [-1, 1].forEach(m => { for (let y = ey + 3; y < hc + hy + 2; y++) for (let i = 0; i < 3; i++) put(CX + m * (ex + 1.5) + i - 1, y, (y + f + i) % 4 === 0 ? 'w' : 'T'); });
    if (s.extra === 'sweat') { const y = ey - 3 + (f % 8) * .5; [[0, 0], [0, 1], [-1, 2], [0, 2], [1, 2], [-1, 3], [0, 3], [1, 3]].forEach(([a, b]) => put(CX + hx + 2 + a, y + b, 'T')); put(CX + hx + 1, y + 3, 'w'); }
    if (s.extra === 'drool') { const l = 2 + (f % 10) * .4; for (let j = 0; j < l; j++) put(CX + 5, hc + 4 + j, 'T'); put(CX + 4, hc + 3 + l, 'T'); put(CX + 5, hc + 3 + l, 'w'); put(CX + 6, hc + 3 + l, 'T'); }
  }
  return g;
}
/* what was holding the water in: a rubber stopper with a ring on it. the last SUNK rows are the part that goes down the hole */
const PLUG = [
  '......yyyyy......',
  '.....yo...oy.....',
  '.....y.....y.....',
  '.....yo...oy.....',
  '......yyyyy......',
  '.....kkkkkkk.....',
  '....kVVVVVUUk....',
  '.kkkkkkkkkkkkkkk.',
  'kVVVVVVVVVVVVVUUk',
  '.kkkkkkkkkkkkkkk.',
  '...kVVVVVVVUUk...',
  '...kVVVVVVVUUk...',
  '....kUUUUUUUk....',
  '.....kkkkkkk.....',
], SUNK = 4;
const GUNN_MOUTH = { x: 21, y: GUNN_H - 12 };           // where the tongue comes out, in his own box

/* ------------------------------------------------------------------ turning drawings into something the page can use */
const _cache = new Map();
function gridToCanvas(rows, flip) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const col = PAL[r[i]]; if (!col) continue; x.fillStyle = col; x.fillRect(flip ? w - 1 - i : i, j, 1, 1); } });
  return c;
}
function sprite(key, rows, flip) {
  const k = key + (flip ? '<' : '');
  if (!_cache.has(k)) _cache.set(k, gridToCanvas(rows, flip));
  return _cache.get(k);
}
function gunnSprite(o) {
  const k = 'gunn' + JSON.stringify(o);                 // same face, same drawing
  if (!_cache.has(k)) { if (_cache.size > 900) [..._cache.keys()].filter(k => k.startsWith('gunn')).slice(0, 400).forEach(k => _cache.delete(k)); _cache.set(k, gridToCanvas(gunnGrid(o))); }
  return _cache.get(k);
}
