/* Zenith website: the pixel-art mountain behind the page.
   One low-resolution canvas scrolls with the page. Summit at the top, bedrock at the bottom.
   Everything here is drawn by code, except the summit, which is built from the launcher artwork. */
(function () {
  'use strict';
  const D = window.ZD, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const T = 16;                                   // one block = 16 art pixels
  const view = $('#view'), g = view.getContext('2d'), hd = $('#hd'), hg = hd.getContext('2d');
  let P = 4, cw = 0, ch = 0, vh = 0, over = 0, vy = 0, worldH = 0, heroH = 0, groundY = 0, gridY = 0, cols = 0, rows = 0, deepRow = 0;

  /* ---------- helpers ---------- */
  const H = (a, b, s = 0) => { let h = Math.imul(a + s * 131 + 11, 374761393) + Math.imul(b + 7, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
  const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); f(c.getContext('2d', { willReadFrequently: true }), c); return c; };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const spr = (map, pal) => mk(Math.max(...map.map(r => r.length)), map.length, c => map.forEach((r, y) => [...r].forEach((k, x) => { if (pal[k]) { c.fillStyle = pal[k]; c.fillRect(x, y, 1, 1); } })));
  const flip = s => mk(s.width, s.height, c => { c.translate(s.width, 0); c.scale(-1, 1); c.drawImage(s, 0, 0); });

  /* ---------- blocks ---------- */
  const ORE = {
    amethyst: ['#e3c8ff', '#a877e0', '#6a429c'], gold: ['#fff0c0', '#f2b962', '#a66a3c'],
    rose: ['#ffc4e4', '#d46aa8', '#843a6c'], silver: ['#ffffff', '#c3ccdf', '#727c98'], ember: ['#ffd0a0', '#f07a4c', '#963a40'],
  };
  const BLOBS = [[3, 2], [10, 3], [6, 7], [12, 9], [2, 11], [8, 12]];
  const SH = { stone: ['#4b475a', '#3e3a4c', '#5a566b'], deep: ['#2f2c3d', '#262332', '#3c394d'], dirt: ['#4f3c46', '#3f2f3a', '#624b53'], bed: ['#2b2836', '#14121b', '#58546a'] };
  const cache = {};
  function base(c, kind, v) {
    const s = SH[kind], run = kind === 'deep' ? 3 : kind === 'dirt' ? 0 : 2;
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const n = H((x + (H(y, v, 5) * 8 | 0)) >> run, y >> (kind === 'bed' ? 1 : 0), v + 20), lim = kind === 'bed' ? .33 : .2;
      c.fillStyle = n < lim ? s[1] : n > 1 - lim ? s[2] : s[0]; c.fillRect(x, y, 1, 1);
    }
  }
  function tile(kind, v = 0) {
    const key = kind + v; if (cache[key]) return cache[key];
    return cache[key] = mk(T, T, c => {
      const [b, ore] = kind.split(':');
      if (b === 'snow') {
        base(c, 'dirt', v);
        for (let x = 0; x < T; x++) {
          const h = 4 + (H(x >> 1, v, 9) * 4 | 0);
          c.fillStyle = '#e2e2f0'; c.fillRect(x, 0, 1, h); c.fillStyle = '#b2b1d0'; c.fillRect(x, h - 1, 1, 1); c.fillStyle = '#ffffff'; c.fillRect(x, 0, 1, 1);
        }
        return;
      }
      base(c, b, v);
      if (!ore) return;
      const [hi, mid, lo] = ORE[ore];
      BLOBS.forEach(([bx, by], i) => {
        if (i === 4 && v % 2) return;
        const x = bx + (H(i, v, 3) * 2 | 0), y = by + (H(i, v, 4) * 2 | 0);
        c.fillStyle = lo; c.fillRect(x, y, 3, 3); c.fillStyle = mid; c.fillRect(x, y, 2, 2); c.fillRect(x + 1, y - 1, 1, 1); c.fillStyle = hi; c.fillRect(x, y, 1, 1);
      });
    });
  }

  /* ---------- sprites ---------- */
  /* Leymona, the yellow parrot of a friend of Zenith, with a lemon leaf on the head: the same parts and the same dance as in the game's menu. */
  const LY = {lhead: ['.......gG.....', '.....gGGd.....', '....YYgdYY....', '..YYLLLYYYYP..', '.YLLLYYYPPPPP.', '.YLLYYYWWPPPP.', 'YLYYYWHKKWPRBB', 'YYYYYWKKKWPBBB', 'YYYYYPKKKPPBBb', '.YYYYPPPPPP.bb', '.SYYYCCPPPP.b.', '..SYYYPPPP....'], lblink: ['.......gG.....', '.....gGGd.....', '....YYgdYY....', '..YYLLLYYYYP..', '.YLLLYYYPPPPP.', '.YLLYYYPPPPPP.', 'YLYYYPPPPPPRBB', 'YYYYYKPPPKPBBB', 'YYYYYPKKKPPBBb', '.YYYYPPPPPP.bb', '.SYYYCCPPPP.b.', '..SYYYPPPP....'], lbody: ['...YYYYPPP..', '..YYYYYYPPY.', '.YYYYYYYYYY.', 'SYYYYYYYYLLY', 'SYYYYYYYLLLY', 'SYYYYYYYYLLY', 'SSYYYYYYLLLY', '.SSYYYYYYLY.', '..SSSYYYYY..', '....SSSS....'], lwing: ['..YYYY.', '.YYLLYY', 'GYYYYYS', 'GGYSYYS', 'DGGYSS.', 'DDGGS..', '.DDG...', '..D....'], lwingup: ['D........', 'GD.G.....', '.GDGD....', '.GGYGG...', '..GYYYYY.', '..GYYLLYY', '...YYYLYS', '....YYYS.', '.....SS..'], ltail: ['....YYG', '...YGGG', '..YGGD.', '.GGGD..', 'GGDD...', 'DD.....'], lfeet: ['..F...F..', '.FFF.FFF.']}, LC = {Y: '#ffd93b', L: '#fff08c', S: '#dfa827', G: '#c3cc3e', D: '#8fa836', P: '#f7955c', R: '#ffc795', C: '#ee6f55', B: '#f6e6c8', b: '#cda47c', W: '#fff6e2', K: '#231a2b', H: '#ffffff', F: '#ec9a94', g: '#7cc34f', d: '#4c8f3c'};
  const ly = {}, lyL = {};
  for (const k in LY) { ly[k] = spr(LY[k], LC); lyL[k] = flip(ly[k]); }
  /** x is the left edge of the 18 pixels, y the ground. dance: a dance on the spot; otherwise hopping along, looking where it goes. */
  function leymona(x, y, t, dance, right) {
    const beat = Math.floor(t / 0.28) % 8;
    let lean = 0, duck = 0, nod = 0, wing = 0, up = 0, left = !right;
    if (dance) {
      lean = [-1, -2, -1, 0, 1, 2, 1, 0][beat]; duck = beat % 2; nod = beat === 1 || beat === 5 ? 1 : 0; wing = beat === 3 || beat === 7 ? 1 : 0;
      left = Math.floor(t / 4.48) % 2 === 1;
    } else { up = Math.round(Math.abs(Math.sin(t * 9)) * 2); duck = up ? 0 : 1; }
    const blink = t % 3.7 < 0.14, half = Math.trunc(lean / 2);
    const part = (n, dx, dy, at) => { const s = (left ? lyL : ly)[n]; g.drawImage(s, Math.round(x + (left ? 18 - at - s.width : at) + dx), Math.round(y + dy)); };
    part('lfeet', 0, -2 - up, 5);
    part('ltail', half, -8 + duck - up, -1);
    part('lbody', half, -12 + duck - up, 3);
    if (wing) part('lwingup', half, -15 + duck - up, -1); else part('lwing', half, -10 + duck - up, 3);
    part(blink ? 'lblink' : 'lhead', lean, -21 + duck + nod - up, 4);
  }
  const BP = { k: '#6b5890', d: '#4a3c68', r: '#ffd58a' };
  const bat = [
    spr(['k....k....k', 'kk..kkk..kk', 'dkkkkkkkkkd', '.ddkrkrkdd.', '..d.kkk.d..', '....k.k....'], BP),
    spr(['...........', '....k.k....', '..kkkkkkk..', '.kkkrkrkkk.', 'kd..kkk..dk', 'd....k....d'], BP)];
  const lantern = spr(['..k..', '..k..', '..k..', '.kkk.', 'kyyyk', 'kywyk', 'kyyyk', '.kkk.'], { k: '#191622', y: '#f2b962', w: '#fff3d0' });
  const gem = p => spr(['.....h......', '....hhm.....', '....hmm..h..', '.h..hmm.hhm.', 'hhm.hmm.hmm.', 'hmm.hmmlhmm.', 'hmmlhmmlhmml', 'hmmlhmmlhmml', '.mllmmllmmll'], { h: p[0], m: p[1], l: p[2] });
  const gems = { amethyst: gem(ORE.amethyst), rose: gem(ORE.rose), silver: gem(ORE.silver) };
  const climber = spr(['.pp.', 'gppp', '.ss.', 'pgpp', 'pgpp', '.kk.', '.kk.'], { p: '#6b4f96', g: '#f2c07a', s: '#e0b294', k: '#15131d' });
  const beaconS = spr(['cccccccccccccccc', 'chhhhhhhhhhhhhhc', 'chccccccccccccmc', 'chcwwwwwwwwwwcmc', 'chcwhhhhhhhhwcmc', 'chcwhffffffhwcmc', 'chcwhffffffhwcmc', 'chcwhffffffhwcmc', 'chcwhffffffhwcmc', 'chcwhffffffhwcmc', 'chcwhhhhhhhhwcmc', 'chcwwwwwwwwwwcmc', 'chccccccccccccmc', 'kkkkkkkkkkkkkkkk', 'kddddddddddddddk', 'kkkkkkkkkkkkkkkk'], { c: '#8f9ab8', h: '#e8eefa', m: '#6c7694', w: '#b9c5de', f: '#ffffff', k: '#191622', d: '#37324a' });

  const CP = { k: '#191622', b: '#9a6445', B: '#c48a5c', d: '#6f4636', g: '#f2c07a', G: '#fff0c0' };
  const chestBody = ['kkkkkkkkgGkkkkkkkk', 'kBBBBBBkggkBBBBBBk', 'kbbbbbbbkkbbbbbbbk', 'kbbbbbbbbbbbbbbbbk', 'kddddddddddddddddk', 'kbbbbbbbbbbbbbbbbk', 'kbbbbbbbbbbbbbbbbk', 'kddddddddddddddddk', 'kkkkkkkkkkkkkkkkkk'];
  const chest = spr(['.kkkkkkkkkkkkkkkk.', 'kBBBBBBBBBBBBBBBBk', 'kbbbbbbbbbbbbbbbbk', 'kbbbbbbbbbbbbbbbbk', 'kddddddkggkddddddk', ...chestBody], CP);
  const chestO = spr(['.kkkkkkkkkkkkkkkk.', 'kBBBBBBBBBBBBBBBBk', 'kddddddddddddddddk', 'kddddddddddddddddk', 'kddddddddddddddddk', 'kkkkkkkkkkkkkkkkkk', '..k..gg..gG..g.k..', '..kgGGggGGggGggk..', 'kkgggGGgggGGgggGkk', ...chestBody.slice(0)], CP);

  const glows = {};
  function glow(col, r) {
    const key = col + r; if (glows[key]) return glows[key];
    const [cr, cg, cb] = rgb(col);
    return glows[key] = mk(r * 2, r * 2, c => {
      const im = c.createImageData(r * 2, r * 2);
      for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) {
        const d = Math.hypot(x - r + .5, y - r + .5) / r; if (d >= 1) continue;
        const v = Math.floor(Math.pow(1 - d, 1.7) * 6 + bay(x, y)) / 6, i = (y * r * 2 + x) * 4;
        im.data[i] = cr; im.data[i + 1] = cg; im.data[i + 2] = cb; im.data[i + 3] = v * 120;
      }
      c.putImageData(im, 0, 0);
    });
  }
  const light = (x, y, col, r, a) => { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(glow(col, r), Math.round(x - r), Math.round(y - r)); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };

  /* ---------- the summit: launcher artwork, turned into living pixel art ---------- */
  const pal = []; for (let i = 0; i < D.pal.length; i += 3) pal.push(D.pal.slice(i, i + 3));
  const lut = new Int16Array(32768).fill(-1);
  function near(r, gg, b) {
    r = clamp(r | 0, 0, 255); gg = clamp(gg | 0, 0, 255); b = clamp(b | 0, 0, 255);
    const k = r >> 3 << 10 | gg >> 3 << 5 | b >> 3; if (lut[k] >= 0) return pal[lut[k]];
    let best = 0, bd = 1e9;
    for (let i = 0; i < pal.length; i++) { const p = pal[i], d = (p[0] - r) ** 2 * .9 + (p[1] - gg) ** 2 * 1.3 + (p[2] - b) ** 2; if (d < bd) { bd = d; best = i; } }
    lut[k] = best; return pal[best];
  }
  let art, mask, hero = null, fit = null;
  const shade = (x, y) => {                       // darker where the headline sits, so the words stay readable
    if (cw < 240) return clamp(.34 + y / heroH * .85, .34, 1);
    const l = clamp((x / cw - .08) / .5, 0, 1); return .5 + .5 * l * l * (3 - 2 * l);
  };
  function buildHero() {
    if (hero && hero.w === cw && hero.h === heroH) return;
    const s = Math.max(cw / art.width, heroH / art.height) * (cw < 240 ? 1.55 : 1), w = art.width * s, h = art.height * s, peak = .6236;
    const fx = clamp((cw < 240 ? .52 : .7) * cw - peak * w, cw - w, 0), fy = cw < 240 ? 0 : (heroH - h) * .55;                       // phones: the peak sits below the words
    fit = { s, x: fx, y: fy, w, h };
    const px = img => mk(cw, heroH, c => { c.imageSmoothingQuality = 'high'; c.drawImage(img, fx, fy, w, h); }).getContext('2d').getImageData(0, 0, cw, heroH).data;
    const a = px(art), m = px(mask), n = cw * heroH, idx = [], out = new ImageData(cw, heroH), raw = new Float32Array(n * 3), wt = new Float32Array(n), rock = new Uint8Array(n);
    for (let y = 0, i = 0; y < heroH; y++) for (let x = 0; x < cw; x++, i++) {
      const k = shade(x, y), d = (bay(x, y) - .5) * 9;
      raw[i * 3] = a[i * 4] * k; raw[i * 3 + 1] = a[i * 4 + 1] * k; raw[i * 3 + 2] = a[i * 4 + 2] * k + (1 - k) * 8;
      wt[i] = m[i * 4] / 255; rock[i] = m[i * 4 + 1] > 127 ? 1 : 0;
      const q = near(raw[i * 3] + d, raw[i * 3 + 1] + d, raw[i * 3 + 2] + d);
      out.data[i * 4] = q[0]; out.data[i * 4 + 1] = q[1]; out.data[i * 4 + 2] = q[2]; out.data[i * 4 + 3] = 255;
      if (wt[i] > .06 && !rock[i]) idx.push(i);
    }
    const stars = [];
    for (let i = 0; stars.length < cw * heroH / 900 && i < 4000; i++) { const x = H(i, 1) * cw | 0, y = H(i, 2) * heroH * .7 | 0, j = y * cw + x; if (!rock[j] && wt[j] < .25) stars.push([x, y, H(i, 3) * 6.28, H(i, 4)]); }
    const cv = mk(cw, heroH, c => c.putImageData(out, 0, 0));
    hero = { w: cw, h: heroH, out, raw, wt, rock, idx: new Int32Array(idx), cv, c: cv.getContext('2d'), stars, last: -1 };
  }
  function aurora(t) {
    const step = Math.floor(t * 12); if (step === hero.last) return; hero.last = step; t = step / 12;
    const { idx, raw, wt, out, rock } = hero, o = out.data, colA = new Float32Array(cw);
    for (let x = 0; x < cw; x++) colA[x] = Math.sin(x * .19 - t * 1.1) * .34 + Math.sin(x * .047 + t * .55) * .5;
    for (let n = 0; n < idx.length; n++) {
      const i = idx[n], x = i % cw, y = i / cw | 0, w = wt[i];
      let j = i + Math.round(Math.sin(y * .085 + t * .9 + x * .02) * 2.2 * w); if (rock[j] || (j / cw | 0) !== y) j = i;
      const gain = 1 + w * .62 * (colA[x] + Math.sin(x * .09 + y * .045 + t * .8) * .36), d = (bay(x, y) - .5) * 10;
      const q = near(raw[j * 3] * gain + d, raw[j * 3 + 1] * gain + d, raw[j * 3 + 2] * (gain * .9 + .1) + d);
      o[i * 4] = q[0]; o[i * 4 + 1] = q[1]; o[i * 4 + 2] = q[2];
    }
    hero.c.putImageData(out, 0, 0);
  }

  /* ---------- static world: treeline, basecamp, rock ---------- */
  let st = null, sky = null, solid = [], caves = [], lamps = [], crystals = [], lava = new Map(), drips = [], clouds = [];
  const broken = new Set();
  const kindAt = (r, c) => {
    if (r >= rows - 1) return 'bed';
    if (r - 3 < 2 + (H(c, 5) > .5 ? 1 : 0)) return 'dirt';
    const deep = r > deepRow + (H(c, r, 8) * 3 | 0), b = deep ? 'deep' : 'stone';
    if (H(r, c, 12) < .13) { const set = deep ? ['ember', 'amethyst', 'silver', 'rose'] : ['gold', 'amethyst', 'rose', 'silver']; return b + ':' + set[H(c, r, 13) * 4 | 0]; }
    return b;
  };
  const isSolid = (r, c) => r < 0 ? false : r >= rows ? true : !!solid[r][clamp(c, 0, cols - 1)];
  function cell(c2, r, c) {
    const x = c * T, y = gridY + r * T, v = H(r, c, 2) * 4 | 0;
    if (solid[r][c]) {
      const top = !isSolid(r - 1, c) && r <= 3;
      c2.drawImage(tile(top ? 'snow' : kindAt(r, c), v), x, y);
      if (!top && !isSolid(r - 1, c)) { c2.fillStyle = 'rgba(236,228,255,.22)'; c2.fillRect(x, y, T, 1); }
      if (!isSolid(r + 1, c)) { c2.fillStyle = 'rgba(6,5,12,.5)'; c2.fillRect(x, y + T - 2, T, 2); }
      c2.fillStyle = 'rgba(6,5,12,.35)';
      if (!isSolid(r, c - 1)) c2.fillRect(x, y, 1, T);
      if (!isSolid(r, c + 1)) c2.fillRect(x + T - 1, y, 1, T);
    } else if (r >= 3) {                           // open air inside the mountain
      c2.drawImage(tile(r > deepRow ? 'deep' : 'stone', v), x, y); c2.fillStyle = 'rgba(15,13,23,.83)'; c2.fillRect(x, y, T, T);
      c2.fillStyle = 'rgba(5,4,10,.42)';
      if (isSolid(r - 1, c)) { c2.fillRect(x, y, T, 4); c2.fillRect(x, y + 4, T, 2); }
      if (isSolid(r, c - 1)) c2.fillRect(x, y, 3, T);
      if (isSolid(r, c + 1)) c2.fillRect(x + T - 3, y, 3, T);
    }
  }
  function pine(c, x, y, h, dark, lite, snow) {
    x = Math.round(x); c.fillStyle = dark; c.fillRect(x, y - 3, 2, 4);
    const tier = Math.max(4, h / 5 | 0);
    for (let i = 0; i < h; i++) {                  // a narrow tip, then branches that step out and tuck back in
      const w = i < 3 ? 0 : Math.round((i / h * .16 + (i % tier) / tier * (.05 + i / h * .13)) * h), yy = y - h + i;
      c.fillStyle = dark; c.fillRect(x - w, yy, w * 2 + 1, 1); c.fillStyle = lite; c.fillRect(x - w, yy, Math.max(1, w * .7 | 0), 1);
      if (snow && i % tier === tier - 1) { c.fillStyle = snow; c.fillRect(x - w, yy, Math.max(1, w * .8 | 0), 1); }
    }
  }
  function ridge(c, y0, amp, seed, dark, lite, hMin, hMax, gap, keep, snow) {
    const crest = x => Math.round(y0 + Math.sin(x * .021 + seed) * amp + Math.sin(x * .057 + seed * 2) * amp * .4);
    for (let x = -8, i = 0; x < cw + 8; i++) { const h = hMin + H(i, seed, 30) * (hMax - hMin) | 0; if (keep(x / cw)) pine(c, x, crest(x) + 3, h, dark, lite, snow); x += gap * (.6 + H(i, seed, 31)); }
    c.fillStyle = dark;
    for (let x = 0; x < cw; x++) { const y = crest(x); for (let k = 0; k < 64; k++) if (1 - k / 64 > bay(x, y + k)) c.fillRect(x, y + k, 1, 1); }
  }
  function buildSky() {
    const key = [cw, heroH, groundY].join(); if (sky && sky.key === key) return;
    const h0 = heroH - 4, h1 = groundY + T, n = 13, stops = ['#191924', '#211f2d', '#2b2637', '#382e40', '#483848', '#5c4550', '#785654'].map(rgb);
    const cv = mk(cw, h1, c => {
      const im = c.createImageData(cw, h1 - h0);
      for (let y = 0; y < h1 - h0; y++) for (let x = 0; x < cw; x++) {
        const f = clamp(Math.floor(y / (h1 - h0) * n + bay(x, y)) / n, 0, 1) * (stops.length - 1), a = stops[f | 0], b = stops[Math.min(stops.length - 1, (f | 0) + 1)], u = f % 1, i = (y * cw + x) * 4;
        for (let k = 0; k < 3; k++) im.data[i + k] = a[k] + (b[k] - a[k]) * u;
        im.data[i + 3] = 255;
      }
      c.putImageData(im, 0, h0);
      const L = groundY - heroH, side = u => u < .2 || u > .78, all = () => true;
      ridge(c, heroH - 2, 5, 1, '#12121b', '#1a1a26', 10, 22, 8, all);
      ridge(c, heroH + L * .4, 9, 4, '#221f2e', '#2c283a', 20, 36, 13, all);
      ridge(c, heroH + L * .68, 8, 7, '#2a2433', '#372f41', 24, 46, 15, all);
      ridge(c, groundY - 6, 3, 9, '#17141f', '#221d2b', 46, 88, 17, side, '#8c86ac');
    });
    cv.key = key; sky = cv;
  }
  function build() {
    const top = el => el.getBoundingClientRect().top + scrollY;
    P = innerWidth < 700 ? 3 : innerWidth > 2200 ? 5 : 4;
    cw = Math.ceil(document.documentElement.clientWidth / P); ch = Math.ceil(innerHeight / P); over = Math.ceil(ch * .4);
    worldH = Math.ceil($('#page').offsetHeight / P); heroH = Math.ceil($('#top').offsetHeight / P); groundY = Math.round(top($('#ground')) / P);
    vh = Math.min(ch + over * 2, worldH); view.width = cw; view.height = vh; view.style.width = cw * P + 'px'; view.style.height = vh * P + 'px';
    gridY = groundY - 3 * T;
    const dens = $$('[data-cave]'); dens.forEach(e => e.style.setProperty('--snap', '0px'));
    dens.forEach(e => { const b = (e.getBoundingClientRect().bottom + scrollY) / P - gridY; e.style.setProperty('--snap', (T - b % T) % T * P + 'px'); });   // every cave floor sits on a whole block
    worldH = Math.ceil($('#page').offsetHeight / P); vh = Math.min(ch + over * 2, worldH); view.height = vh; view.style.height = vh * P + 'px';
    buildHero(); buildSky();
    cols = Math.ceil(cw / T); rows = Math.ceil((worldH - gridY) / T); deepRow = Math.floor((top($('#questions')) / P - gridY) / T);
    solid = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => {
      const edge = Math.min(c, cols - 1 - c), up = cols < 12 ? 0 : edge === 0 ? 2 : edge === 1 ? 1 + (H(c, 3) > .4 ? 1 : 0) : edge === 2 && H(c, 4) > .5 ? 1 : 0; return r >= 3 - up;
    }));
    caves = $$('[data-cave]').map((el, n) => {
      const b = el.getBoundingClientRect(), x0 = Math.floor(b.left / P / T) - 1, x1 = Math.ceil(b.right / P / T);
      const r0 = Math.max(5, Math.floor(((b.top + scrollY) / P - gridY) / T)), r1 = Math.min(rows - 2, Math.round(((b.bottom + scrollY) / P - gridY) / T) - 1), plain = 'plain' in el.dataset;
      for (let r = r0; r <= r1; r++) for (let c = Math.max(0, x0); c <= Math.min(cols - 1, x1); c++) {
        const ex = Math.min(c - x0, x1 - c), ey = Math.min(r - r0, r1 - r);
        if (!plain && (ex + ey < 1 || (ex === 0 && H(r, c, 40) < .4) || (r === r0 && H(r, c, 41) < .4))) continue;
        solid[r][c] = false;
      }
      return { x0, x1, r0, r1, n, plain };
    });
    broken.forEach(k => { const [r, c] = k.split(',').map(Number); if (solid[r] && c < cols) solid[r][c] = false; });
    st = mk(cw, worldH + T, c => { c.drawImage(sky, 0, 0); for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) cell(c, r, q); });
    decorate(); layoutHD(); place(true);
  }
  const around = (c2, r, c) => { for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) if (y >= 0 && y < rows && x >= 0 && x < cols) cell(c2, y, x); };
  /* Anything that stands on blocks falls when they are mined. x is its middle, y0 where it stood, half how far its feet reach; returns where it stands now. */
  const falls = new Map(); let step = 0;
  function drop(id, x, y0, half = 0) {
    const floor = y => { let q = Math.max(0, Math.ceil((y - gridY) / T - .001)); while (q < rows - 1 && !isSolid(q, Math.floor((x - half) / T)) && !isSolid(q, Math.floor((x + half) / T))) q++; return gridY + q * T; };
    let f = falls.get(id); if (!f) falls.set(id, f = { y: floor(y0), v: 0 });
    const to = floor(f.y);
    if (f.y < to || f.v < 0) { f.v = Math.min(260, f.v + 340 * step); f.y += f.v * step; if (f.y >= to) { if (f.v > 70) puff(x, to - 1, ['#8d88ad', '#5a566e', '#3d3950'], 8, 22, 46, .5); f.y = to; f.v = 0; } }
    return Math.round(f.y);
  }
  /* Lava falls into any hole under it, and where it lands it creeps three blocks to each side. One call is one step; returns true while it moves. */
  function flow(now) {
    let moved = false;
    const pour = (r, c, lv, fall, from) => {
      if (r < 3 || r >= rows - 1 || c < 0 || c >= cols || solid[r][c]) return;
      const k = r * cols + c, was = lava.get(k);
      if (was && (was.src || was.fall || (!fall && was.lv <= lv))) return;
      lava.set(k, { r, c, lv, fall, from, t: was ? was.t : now }); moved = true;
    };
    [...lava.values()].forEach(l => {
      const age = now - l.t; if (age < .16) return;
      const held = isSolid(l.r + 1, l.c); if (!held) pour(l.r + 1, l.c, 0, true, 0);
      if (age > .4 && l.lv < 3 && (held || l.src)) { pour(l.r, l.c - 1, l.lv + 1, false, 1); pour(l.r, l.c + 1, l.lv + 1, false, -1); }
    });
    return moved;
  }
  function decorate() {
    lamps = []; crystals = []; lava = new Map(); drips = []; falls.clear();
    caves.forEach(k => {
      if (k.plain) return;
      for (let c = Math.max(0, k.x0); c <= Math.min(cols - 1, k.x1); c++) {
        let r = k.r0; while (r < k.r1 && solid[r][c]) r++;
        const x = c * T, y = gridY + r * T, n = H(c, k.n, 50);
        if (n < .2 && lamps.every(l => Math.abs(l[0] - x) > 40 || Math.abs(l[1] - y) > 40)) lamps.push([x + 5, y]);
        else if (n > .84) drips.push([x + 7, y, H(c, 3, 52) * 5]);
        let f = k.r1; while (f > k.r0 && solid[f][c]) f--;
        const m = H(c, k.n, 51);
        if (isSolid(f + 1, c) && m < .22) crystals.push([x + 2, gridY + (f + 1) * T - 9, ['amethyst', 'rose', 'silver'][Math.min(2, m * 14 | 0)], m * 30]);
      }
    });
    const last = caves[caves.length - 2];
    const foot = Math.floor(spot('#beacon').x / T);          // the beacon stands on its own blocks, never on lava
    if (last) for (let c = 0; c < cols; c++) { if (Math.abs(c - foot) < 3) continue; const r = last.r1 + 1; if (r < rows - 1 && solid[r][c] && !isSolid(r - 1, c) && c >= cols * .12 && c < cols * .4) lava.set(r * cols + c, { r, c, lv: 0, t: -999, src: true }); }
    const c2 = st.getContext('2d');
    lava.forEach(l => { solid[l.r][l.c] = false; }); lava.forEach(l => around(c2, l.r, l.c));
    crystals = crystals.filter(k => !lava.has(Math.round((k[1] + 9 - gridY) / T) * cols + Math.floor(k[0] / T)));
    for (let i = 0; i < 60 && flow(i - 99); i++);          // after a resize, holes that were open before are already full
    clouds = Array.from({ length: 9 }, (_, i) => ({ x: H(i, 60) * cw * 1.4, y: heroH * (.62 + H(i, 61) * .4), v: 1.5 + H(i, 62) * 3, s: i % 3 }));
  }
  const cloudSpr = [0, 1, 2].map(n => mk(110, 26, c => {
    c.fillStyle = '#8a879d';
    for (let y = 0; y < 26; y++) for (let x = 0; x < 110; x++) {
      let v = 0; for (let i = 0; i < 6; i++) { const bx = 16 + i * 15 + H(i, n, 70) * 8, by = 14 + (H(i, n, 71) - .5) * 8, r = 9 + H(i, n, 72) * 9; v = Math.max(v, 1 - Math.hypot((x - bx) / 1.7, y - by) / r); }
      v *= Math.min(1, x / 20, (109 - x) / 20, y / 6, (25 - y) / 6);           // soft edges, so no cloud ends in a straight line
      if (v * 1.5 > bay(x, y)) c.fillRect(x, y, 1, 1);
    }
  }));

  /* ---------- full-detail tiles over the summit (the original painting) ---------- */
  const full = new Image(); let hc = 0, hr = 0, until = null, on = null, shaders = false;
  const CS = () => P * 8;
  function layoutHD() {
    const key = cw + 'x' + heroH + 'x' + P; if (hd.dataset.key === key) return; hd.dataset.key = key;
    hc = Math.ceil(cw / 8); hr = Math.ceil(heroH / 8); hd.width = hc * CS(); hd.height = heroH * P; hd.style.width = hd.width + 'px'; hd.style.height = hd.height + 'px';
    const first = !until; until = new Float64Array(hc * hr); on = new Uint8Array(hc * hr);
    if (shaders) until.fill(Infinity);
    else if (first) { const now = performance.now(), px = hc * .7, py = hr * .4; for (let i = 0; i < until.length; i++) until[i] = now + 1300 + Math.hypot(i % hc - px, (i / hc | 0) - py) * 46 + H(i, 80) * 260; }
  }
  function tilesHD(now) {
    if (!full.complete || !full.naturalWidth || !on) return;
    const s = CS(), k = full.naturalWidth / (fit.w * P);
    for (let i = 0; i < on.length; i++) {
      const want = until[i] > now ? 1 : 0; if (want === on[i]) continue;
      on[i] = want; const x = i % hc * s, y = (i / hc | 0) * s;
      if (!want) { hg.clearRect(x, y, s, s); continue; }
      hg.drawImage(full, (x - fit.x * P) * k, (y - fit.y * P) * k, s * k, s * k, x, y, s, s);
      const a = 1 - shade((x + s / 2) / P, (y + s / 2) / P); if (a > .01) { hg.fillStyle = `rgba(13,14,22,${a})`; hg.fillRect(x, y, s, s); }
    }
  }
  function reveal(px, py) {
    if (shaders || !until) return; const s = CS(), now = performance.now(), cx = px / s, cy = py / s;
    for (let y = Math.max(0, Math.floor(cy - 4)); y < Math.min(hr, cy + 4); y++) for (let x = Math.max(0, Math.floor(cx - 4)); x < Math.min(hc, cx + 4); x++) {
      const d = Math.hypot(x + .5 - cx, y + .5 - cy), i = y * hc + x; if (d < 2.9 + H(x, y, 81) * .8) until[i] = Math.max(until[i], now + 420 + (3 - d) * 170 + H(x, y, 82) * 260);
    }
  }
  let waves = [];
  function setShaders(v, x, y) {
    shaders = v; const s = CS(), now = performance.now(); waves = [];
    for (let i = 0; i < until.length; i++) {
      const d = Math.hypot(i % hc - x / s, (i / hc | 0) - y / s) * 22;
      if (v) waves.push([now + d, i]); else until[i] = now + d;
    }
    waves.sort((a, b) => b[0] - a[0]);
  }

  /* ---------- particles, mining ---------- */
  let parts = []; const mouse = { x: -1, y: -1, free: false };
  const puff = (x, y, tones, n, up = 26, spread = 34, life = .8) => { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * spread, vy: -Math.random() * up, l: life * (.5 + Math.random() * .7), c: tones[Math.random() * tones.length | 0], s: Math.random() < .3 ? 2 : 1 }); };
  const at = (px, py) => { const c = Math.floor(px / P / T), r = Math.floor((py / P - gridY) / T); return r >= 0 && r < rows - 1 && c >= 0 && c < cols && solid[r][c] ? [r, c] : null; };
  function mine(px, py) {
    const hit = at(px, py); if (!hit) return null;
    const [r, c] = hit, kind = kindAt(r, c), c2 = st.getContext('2d'); solid[r][c] = false; broken.add(r + ',' + c);
    if (r < 3) c2.drawImage(sky, c * T, gridY + r * T, T, T, c * T, gridY + r * T, T, T);
    around(c2, r, c); const [b, ore] = kind.split(':');
    for (let i = 0; i < 4; i++) puff(c * T + 4 + (i & 1) * 8, gridY + r * T + 4 + (i >> 1) * 8, ore ? [...ORE[ore], SH[b][0]] : SH[b], 6);
    return { ore: ore || null };
  }

  /* ---------- frame ---------- */
  let shot = null, nextShot = 0, beam = 0, lastT = 0, lastFlow = 0; const birdS = { x: 60, d: 1, wait: 0 };
  const px = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const seen = (y, m = 40) => y > vy - m && y < vy + vh + m;
  const close = (id, y) => seen(y, 60) || seen((falls.get(id) || { y }).y, 90);          // where it was, or where it fell to
  const spot = id => { const b = $(id).getBoundingClientRect(); return { x: Math.round((b.left + b.width / 2) / P), y: Math.round((b.bottom + scrollY) / P) }; };
  function place(force) {
    const sy = scrollY / P; if (!force && (sy - vy > over * .3 || vy === 0) && (vy + vh - sy - ch > over * .3 || vy === worldH - vh)) return false;
    const v = clamp(Math.floor(sy - over), 0, Math.max(0, worldH - vh)); if (v === vy && !force) return false;
    vy = v; view.style.transform = `translateY(${vy * P}px)`; return true;
  }
  function drawSummit(t) {
    aurora(t); g.drawImage(hero.cv, 0, 0);
    hero.stars.forEach(([x, y, ph, b]) => {
      const v = Math.sin(t * (1 + b * 2) + ph); if (v < -.2) return; px(x, y, v > .6 ? '#ffffff' : '#a9a4c4');
      if (b > .93 && v > .5) { px(x - 1, y, '#8d88ad', 3); px(x, y - 1, '#8d88ad', 1, 3); px(x, y, '#ffffff'); }
    });
    if (!nextShot) nextShot = t + 3;
    if (t > nextShot) { shot = { x: cw * (.3 + Math.random() * .7), y: heroH * .04, t }; nextShot = t + 5 + Math.random() * 6; }
    if (shot) {
      const a = (t - shot.t) * 120;
      for (let i = 0; i < 16; i++) { const x = Math.round(shot.x - a + i), y = Math.round(shot.y + (a - i) * .45); if (a > i && x >= 0 && x < cw && y >= 0 && y < heroH && !hero.rock[y * cw + x]) px(x, y, i < 3 ? '#ffffff' : i < 8 ? '#d9c8f0' : '#7d6c9c'); }
      if (a > 140) shot = null;
    }
    clouds.forEach(k => { g.globalAlpha = .17; g.drawImage(cloudSpr[k.s], Math.round((k.x + t * k.v) % (cw + 120) - 115), Math.round(k.y)); g.globalAlpha = 1; });
    const sx = Math.round(fit.x + .6236 * fit.w), sy = Math.round(fit.y + .383 * fit.h), f = Math.floor(t * 5) % 4;   // a flag on the summit
    light(sx + 1, sy - 6, '#ffe2b0', 16, .55 + Math.sin(t * 2) * .12); px(sx, sy - 11, '#e8ecf6', 1, 12);
    for (let i = 0; i < 7; i++) px(sx + 1 + i, sy - 11 + ((i + f) % 4 < 2 ? 0 : 1), i < 5 ? '#ffffff' : '#f2c07a', 1, 4);
    g.drawImage(climber, sx - 7, sy - 4);
  }
  function fire(x, y, t) {
    const f = Math.floor(t * 9);
    light(x, y - 8, '#ff9a50', 62, .72 + Math.sin(t * 9) * .05 + Math.sin(t * 5.3) * .06); light(x, y - 6, '#ffd08a', 26, .7);
    for (let i = -6; i <= 6; i++) {
      const h = Math.round(Math.max(0, (14 - Math.abs(i) * 1.9) * (.65 + H(i + 9, f, 93) * .6))); if (h < 1) continue;
      px(x + i, y - 3 - h, '#e2603e', 1, h); const m = Math.round(h * .68), n = Math.round(h * .4); if (Math.abs(i) < 5) px(x + i, y - 3 - m, '#f8a84e', 1, m); if (Math.abs(i) < 3) px(x + i, y - 3 - n, '#fff0b8', 1, n);
    }
    px(x - 9, y - 3, '#5b4038', 18, 3); px(x - 7, y - 4, '#7a5646', 5, 2); px(x + 3, y - 4, '#7a5646', 5, 2); px(x - 9, y - 3, '#8a6450', 2, 2); px(x + 8, y - 3, '#3d2a2a', 1, 3);
    if (Math.random() < .25) puff(x + Math.random() * 6 - 3, y - 12, ['#ffcf7a', '#f2804c'], 1, 40, 10, 1.1);
  }
  function drawCamp(t, dt) {
    const cx = spot('#camp').x; fire(cx, drop('camp', cx, groundY, 5), t);
    {                                  // Leymona around the fire: he dances, drops into holes and hops out of shallow ones
      const lo = cols >= 12 ? 3 * T : 4, hi = cw - 16 - lo, y = drop('bird', birdS.x + 8, groundY, 3), me = falls.get('bird'), row = Math.round((y - gridY) / T) - 1, wall = (q, n) => isSolid(q, Math.floor((birdS.x + 8 + birdS.d * n) / T));
      if (birdS.wait > 0) birdS.wait -= dt;
      else if (me.v) { if (!wall(Math.floor((y - 1 - gridY) / T), 8)) birdS.x += birdS.d * 22 * dt; }
      else if (wall(row, 9)) { if (wall(row - 1, 9) || isSolid(row - 1, Math.floor((birdS.x + 8) / T))) birdS.d *= -1; else me.v = -118; }
      else { birdS.x += birdS.d * 10 * dt; if (Math.random() < .006) birdS.wait = 4 + Math.random() * 4; }
      if (birdS.x > hi) birdS.d = -1; if (birdS.x < lo) birdS.d = 1;
      leymona(birdS.x, y + 1, t, birdS.wait > 0 && !me.v, birdS.d > 0);
    }
    const sk = $('#skin'), sb = sk.getBoundingClientRect(), off = (drop('skin', (sb.left + sb.width / 2) / P, groundY, 9) - groundY) * P; if (sk.dataset.off !== String(off)) { sk.dataset.off = off; sk.style.transform = off ? `translateY(${off}px)` : ''; }
    for (let i = 0; i < 4; i++) {                  // owls in the trees
      const ex = Math.round(cw * (i % 2 ? .05 + H(i, 95) * .1 : .85 + H(i, 95) * .1)), ey = groundY - 42 - i * 9;
      if ((t * 1.3 + i * 1.7) % 4 > .16 && Math.sin(t * .4 + i * 2.4) > -.5) { px(ex, ey, '#ffd58a'); px(ex + 3, ey, '#ffd58a'); }
    }
  }
  function drawRest(t) {                           // a second camp, with a chest that cannot stay shut
    const k = caves[caves.length - 4]; let y = gridY + (k.r1 + 1) * T; if (!close('camp2', y) && !close('chest', y)) return;
    const x = spot('#camp2').x, a = t % 5, open = a > 3; fire(x, drop('camp2', x, y, 5), t); y = drop('chest', x + 37, y, 6);
    if (open) light(x + 38, y - 12, '#ffd27a', 26, .75); g.drawImage(open ? chestO : chest, x + 28, y - (open ? 18 : 14));
    if (open && Math.random() < .3) puff(x + 32 + Math.random() * 12, y - 13, ['#ffe9b8', '#f2c07a', '#ffffff'], 1, 46, 14, 1);
  }
  function drawCaves(t) {
    lamps.forEach(([x, y], i) => { if (!close('lamp' + i, y)) return; if (!isSolid(Math.round((y - gridY) / T) - 1, Math.floor(x / T))) y = drop('lamp' + i, x + 2, y + lantern.height) - lantern.height; else if (!falls.has('lamp' + i)) falls.set('lamp' + i, { y: y + lantern.height, v: 0 }); light(x + 2, y + 5, '#ffa860', 44, .62 + Math.sin(t * 6 + i * 2) * .05 - (H(Math.floor(t * 8), i) > .9 ? .1 : 0)); g.drawImage(lantern, x, y); });
    crystals.forEach(([x, y, k, ph], i) => { if (!close('gem' + i, y)) return; y = drop('gem' + i, x + 6, y + 9, 3) - 9; light(x + 6, y + 4, ORE[k][1], 22, .38 + Math.sin(t * 1.6 + ph) * .2); g.drawImage(gems[k], x, y); if ((t * .7 + ph) % 3 < .2) { px(x + 5, y + 1, '#ffffff', 1, 3); px(x + 4, y + 2, '#ffffff', 3); } });
    drips.forEach(([x, y, o]) => { if (!seen(y, 120) || !isSolid(Math.round((y - gridY) / T) - 1, Math.floor(x / T))) return; const a = (t + o * 3) % 5; px(x, y, '#3d3950', 3, 3); px(x + 1, y + 3, '#3d3950', 1, 3); if (a < 1.1) px(x + 1, y + 6 + a * a * 60, '#9fb4e0', 1, 2); });
    if (t - lastFlow > .1) { lastFlow = t; flow(t); }
    const lt = Math.floor(t), tall = l => l.fall ? T : T - 2 - l.lv * 3, side = (l, d) => { const n = lava.get(l.r * cols + l.c + d); return n && n.r === l.r ? (tall(l) + tall(n)) / 2 : tall(l); };
    lava.forEach(l => {
      const { r, c } = l, x = c * T, y = gridY + r * T; if (!seen(y)) return;
      const grow = clamp((t - l.t) / (l.fall ? .16 : .4), 0, 1), L = side(l, -1), M = tall(l), R = side(l, 1), run = l.fall ? t * 26 : 0;
      for (let i = 0; i < T; i += 2) {
        if (l.from && (l.from > 0 ? T - i : i + 2) > grow * T) continue;       // creeping in from the side
        const u = i / T, h = Math.round((u < .5 ? L + (M - L) * u * 2 : M + (R - M) * (u - .5) * 2) / 2) * 2, end = l.fall ? Math.round(grow * 8) * 2 : T;
        for (let j = T - h; j < end; j += 2) {
          const w = y + j - run, n = Math.sin((x + i) * .16 + t * .7) + Math.sin((l.fall ? w * .22 : j * .5) - t * .5 + (x + i) * .07) + H(i + x, j + (l.src ? 0 : r * T), lt) * .5;
          px(x + i, y + j, n > 1.15 ? '#ffd27a' : n > .3 ? '#f58a48' : n > -.6 ? '#d4553f' : '#9c3542', 2, 2);
        }
        if (!l.fall) px(x + i, y + T - h, '#ffb868', 2, 1);
      }
      if ((c + r) % 2) light(x + 8, y + 2, '#ff7a40', 34, .34 * grow);
      if (Math.random() < (l.fall && isSolid(r + 1, c) ? .05 : l.src && !lava.has((r - 1) * cols + c) ? .006 : 0)) puff(x + Math.random() * T, y + (l.fall ? T - 2 : 2), ['#ffd27a', '#f58a48'], 3, 34, 12);
    });
    if (cols >= 12) caves.forEach((k, n) => { if (k.plain) return; for (let b = 0; b < 2; b++) { const w = (k.x1 - k.x0) * T, y = gridY + (k.r0 + 1.4) * T; if (!seen(y)) return; const u = (t * (16 + b * 7) + n * 130 + b * 90) % (w * 2), x = k.x0 * T + (u < w ? u : w * 2 - u); g.drawImage(bat[Math.floor(t * 9 + b) % 2], Math.round(x), Math.round(y + Math.sin(t * 2.3 + b * 2) * 6)); } });
  }
  function drawBeacon(t, dt) {
    const bs = spot('#beacon'); if (!seen(bs.y, 260) && !close('beacon', bs.y)) return;
    const col = Math.floor(bs.x / T), c = col * T, y = gridY + (caves[caves.length - 2].r1 + 1) * T, by = drop('beacon', c + 8, y); let up = Math.floor((y - gridY) / T) - 2; while (up > 0 && !isSolid(up, col)) up--;
    const box = $('#beacon').getBoundingClientRect(), topY = Math.max(gridY + (up + 1) * T, box.left < innerWidth * .3 ? Math.round((box.top + scrollY) / P) : 0), w = Math.round(4 + beam * 5), hue = ['#fff3d6', '#ffe9b8', '#fbd796', '#f5c07c', '#eeb068', '#f5c07c', '#fbd796', '#ffe9b8'];
    for (let yy = by - T; yy > topY; yy -= 4) { const k = hue[Math.floor(((yy + t * 46) / 14 % 8 + 8) % 8)], h = Math.min(4, yy - topY); g.globalAlpha = .26 + Math.min(1, beam) * .2; px(c + 6 - w, yy - h, k, w * 2 + 4, h); g.globalAlpha = .85; px(c + 8 - (w >> 1), yy - h, k, w, h); }
    g.globalAlpha = 1; px(c + 7, topY, '#ffffff', 2, by - T - topY);
    for (let k = by - 20; k > topY; k -= 34) light(c + 8, k, '#f5c07c', 34, Math.min(1, .3 + beam * .25));
    light(c + 8, by - 8, '#ffffff', 34, .55); g.drawImage(beaconS, c, by - T);
    for (let i = -2; i <= 2; i++) if (isSolid(Math.round((y - gridY) / T), col + i)) g.drawImage(tile('deep:silver', i + 2), c + i * T, y);
    if (Math.random() < .3 + beam) puff(c + 8 + Math.random() * 14 - 7, by - 18 - Math.random() * 40, ['#ffe9b8', '#f5c07c', '#ffffff'], 1, 60, 8, 1);
    beam = Math.max(0, beam - dt * .5);
  }
  function draw(t) {
    const dt = step = clamp(t - lastT, 0, .1); lastT = t;
    g.setTransform(1, 0, 0, 1, 0, -vy); g.imageSmoothingEnabled = false;
    if (vy < heroH) drawSummit(t);
    g.drawImage(st, 0, vy, cw, vh, 0, vy, cw, vh);
    if (vy < groundY) for (let i = 0, n = cw * .22; i < n; i++) {           // snow
      const v = 9 + H(i, 90) * 14, y = vy + ((H(i, 91) * vh + t * v - vy) % vh + vh) % vh, x = ((H(i, 92) * cw + Math.sin(t * .7 + i) * 5 - t * 3) % cw + cw) % cw, s = i % 9 ? 1 : 2;
      if (y < groundY) px(x, y, i % 3 ? '#9d98b8' : '#f3f1fa', s, s);
    }
    if (seen(groundY, 90)) drawCamp(t, dt);
    if (vy + vh > groundY) { drawCaves(t); drawRest(t); drawBeacon(t, dt); }
    const m = mouse.free && at(mouse.x, mouse.y + scrollY);
    if (m) { const x = m[1] * T, y = gridY + m[0] * T; px(x, y, 'rgba(255,255,255,.13)', T, T); const k = 'rgba(255,255,255,.75)'; px(x, y, k, T); px(x, y + T - 1, k, T); px(x, y, k, 1, T); px(x + T - 1, y, k, 1, T); }
    parts = parts.filter(p => (p.l -= dt) > 0); parts.forEach(p => { p.vy += 70 * dt; p.x += p.vx * dt; p.y += p.vy * dt; px(p.x, p.y, p.c, p.s, p.s); });
  }
  let prev = 0; const cost = [];
  function loop(now) {
    requestAnimationFrame(loop); if (document.hidden) return;
    while (waves.length && waves[waves.length - 1][0] <= now) until[waves.pop()[1]] = Infinity;
    const moved = place(); tilesHD(now); if (!moved && now - prev < 31) return;
    prev = now; const a = performance.now(); draw(now / 1000); cost.push(performance.now() - a); if (cost.length > 120) cost.shift();
  }

  /* ---------- start ---------- */
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  window.ZWorld = {
    ready: null, tile: (k, v) => tile(k, v).toDataURL(), sprite: spr, ORE, mine, at, setShaders, reveal, mouse, cost,
    puffPage: (x, y, n) => puff(x / P, y / P, ['#ffffff', '#ffe2b0', '#f2c07a', '#e58fb4', '#b98ae6'], n, 90, 110, 1.2),
    power: () => { beam = 1.6; }, marks: () => ({ ground: groundY * P, hero: heroH * P }),
  };
  window.ZWorld.ready = Promise.all([load(D.art), load(D.mask)]).then(([a, m]) => {
    art = a; mask = m; full.src = 'assets/summit.webp'; build();
    let q = 0, size = $('#page').offsetHeight + 'x' + innerWidth, ih = innerHeight;
    const again = () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => { build(); draw(performance.now() / 1000); }); };
    new ResizeObserver(() => { const k = $('#page').offsetHeight + 'x' + innerWidth; if (k !== size) { size = k; again(); } }).observe($('#page'));
    addEventListener('resize', () => { if (Math.abs(innerHeight - ih) > 120) { ih = innerHeight; again(); } });
    requestAnimationFrame(loop);
  });
})();
