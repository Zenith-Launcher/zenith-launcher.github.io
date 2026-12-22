/* Zenith website: the comic of Sultan and Leymona, drawn by code. It plays while it can be seen. */
(function () {
  "use strict";
  const cv = document.querySelector("#comic");
  if (!cv) return;
  const g = cv.getContext("2d"), W = cv.width, HI = cv.height, GROUND = HI - 20;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mk = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); return c; };
  const spr = (map, pal) => mk(Math.max(...map.map((r) => r.length)), map.length, (c) => map.forEach((r, y) => [...r].forEach((k, x) => { if (pal[k]) { c.fillStyle = pal[k]; c.fillRect(x, y, 1, 1); } })));
  const flip = (s) => mk(s.width, s.height, (c) => { c.translate(s.width, 0); c.scale(-1, 1); c.drawImage(s, 0, 0); });
  const px = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const H = (a, b) => { let h = Math.imul(a + 11, 374761393) + Math.imul(b + 7, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  /* Leymona, the yellow parrot of a friend of Zenith, with a lemon leaf on the head: the same parts and the same dance as in the game's menu. */
  const LY = {lhead: [".......gG.....", ".....gGGd.....", "....YYgdYY....", "..YYLLLYYYYP..", ".YLLLYYYPPPPP.", ".YLLYYYWWPPPP.", "YLYYYWHKKWPRBB", "YYYYYWKKKWPBBB", "YYYYYPKKKPPBBb", ".YYYYPPPPPP.bb", ".SYYYCCPPPP.b.", "..SYYYPPPP...."], lblink: [".......gG.....", ".....gGGd.....", "....YYgdYY....", "..YYLLLYYYYP..", ".YLLLYYYPPPPP.", ".YLLYYYPPPPPP.", "YLYYYPPPPPPRBB", "YYYYYKPPPKPBBB", "YYYYYPKKKPPBBb", ".YYYYPPPPPP.bb", ".SYYYCCPPPP.b.", "..SYYYPPPP...."], lbody: ["...YYYYPPP..", "..YYYYYYPPY.", ".YYYYYYYYYY.", "SYYYYYYYYLLY", "SYYYYYYYLLLY", "SYYYYYYYYLLY", "SSYYYYYYLLLY", ".SSYYYYYYLY.", "..SSSYYYYY..", "....SSSS...."], lwing: ["..YYYY.", ".YYLLYY", "GYYYYYS", "GGYSYYS", "DGGYSS.", "DDGGS..", ".DDG...", "..D...."], lwingup: ["D........", "GD.G.....", ".GDGD....", ".GGYGG...", "..GYYYYY.", "..GYYLLYY", "...YYYLYS", "....YYYS.", ".....SS.."], ltail: ["....YYG", "...YGGG", "..YGGD.", ".GGGD..", "GGDD...", "DD....."], lfeet: ["..F...F..", ".FFF.FFF."]}, LC = {Y: "#ffd93b", L: "#fff08c", S: "#dfa827", G: "#c3cc3e", D: "#8fa836", P: "#f7955c", R: "#ffc795", C: "#ee6f55", B: "#f6e6c8", b: "#cda47c", W: "#fff6e2", K: "#231a2b", H: "#ffffff", F: "#ec9a94", g: "#7cc34f", d: "#4c8f3c"};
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
    part("lfeet", 0, -2 - up, 5);
    part("ltail", half, -8 + duck - up, -1);
    part("lbody", half, -12 + duck - up, 3);
    if (wing) part("lwingup", half, -15 + duck - up, -1); else part("lwing", half, -10 + duck - up, 3);
    part(blink ? "lblink" : "lhead", lean, -21 + duck + nod - up, 4);
  }
  /* Sultan, a friend's black and white cat, eats Leymona, who doesn't stay in there for long: the same parts and times as in the game's menu. */
  const SU = {shead:  ["..K..............K..", ".KCK............KCK.", ".KPCK..........KCPK.", ".KPPCKKKKKKKKKKCPPK.", ".KCCCCCCccccCCCCCCK.", "KCCCCCCCCccCCCCCCCCK", "KCCEGGECCCCCCEGGECCK", "KCEGHkGECCCCEGHkGECK", "KCEGkkGECCCCEGkkGECK", "KCCEGGECWNNWCEGGECCK", "KCCCCCCWWNNWWCCCCCCK", "KCCCCCWWWWWWWWCCCCCK", ".KCCCCWmWmmWmWCCCCK.", "..KKKCWWmWWmWWCKKK..", ".....KKwwwwwwKK....."], shunt:  ["..K..............K..", ".KCK............KCK.", ".KPCK..........KCPK.", ".KPPCKKKKKKKKKKCPPK.", ".KCCCCCCccccCCCCCCK.", "KCCCCCCCCccCCCCCCCCK", "KCCCCCCCCCCCCCCCCCCK", "KCKKKKKKCCCCKKKKKKCK", "KCEGGkkECCCCEGGkkECK", "KCCEGkECWNNWCEGkECCK", "KCCCCCCWWNNWWCCCCCCK", "KCCCCCWWWWWWWWCCCCCK", ".KCCCCWmWmmWmWCCCCK.", "..KKKCWWmWWmWWCKKK..", ".....KKwwwwwwKK....."], shappy:  ["..K..............K..", ".KCK............KCK.", ".KPCK..........KCPK.", ".KPPCKKKKKKKKKKCPPK.", ".KCCCCCCccccCCCCCCK.", "KCCCCCCCCccCCCCCCCCK", "KCCCCCCCCCCCCCCCCCCK", "KCCCGGCCCCCCCCGGCCCK", "KCCGCCGCCCCCCGCCGCCK", "KCCCCCCCWNNWCCCCCCCK", "KCCPPCCWWNNWWCCPPCCK", "KCCCCCWWWWWWWWCCCCCK", ".KCCCCWmWmmWmWCCCCK.", "..KKKCWWmWWmWWCKKK..", ".....KKwwwwwwKK....."], swide:  ["..K..............K..", ".KCK............KCK.", ".KPCK..........KCPK.", ".KPPCKKKKKKKKKKCPPK.", ".KCCCCCCccccCCCCCCK.", "KCCCCCCCCccCCCCCCCCK", "KCEGGGGECCCCEGGGGECK", "KCGGHkGGCCCCGGHkGGCK", "KCGGkkGGCCCCGGkkGGCK", "KCEGGGGEWNNWEGGGGECK", "KCCCCCCWWNNWWCCCCCCK", "KCCCCCWWWWWWWWCCCCCK", ".KCCCCWWmmmmWWCCCCK.", "..KKKCWWWWWWWWCKKK..", ".....KKwwwwwwKK....."], sopen:  ["..K..............K..", ".KCK............KCK.", ".KPCK..........KCPK.", ".KPPCKKKKKKKKKKCPPK.", ".KCCCCCCccccCCCCCCK.", "KCCCCCCCCccCCCCCCCCK", "KCCCCCCCCCCCCCCCCCCK", "KCCGGGCCCCCCCCGGGCCK", "KCGCCCGCCCCCCGCCCGCK", "KCCCCCCWWNNWWCCCCCCK", "KCCCCCWWWWWWWWCCCCCK", "KCCCCWWkkkkkkWWCCCCK", ".KCCCWkkkkkkkkWCCCK.", "..KKCWkkTTTTkkWCKK..", "....KWwkTTTTkwWK....", ".....KKwwwwwwKK....."], schew1:  ["..K..............K..", ".KCK............KCK.", ".KPCK..........KCPK.", ".KPPCKKKKKKKKKKCPPK.", ".KCCCCCCccccCCCCCCK.", "KCCCCCCCCccCCCCCCCCK", "KCCCCCCCCCCCCCCCCCCK", "KCCCGGCCCCCCCCGGCCCK", "KCCGCCGCCCCCCGCCGCCK", "KCCCCCCCWNNWCCCCCCCK", "KCCCWWWWWNNWWWWWCCCK", "KCCWWWWWWWWWWWWWWCCK", ".KCWWWWWmmmmWWWWWCK.", "..KWWWWWWYSgWWWWWK..", "...KKwwwwYSgwwwKK...", ".........gDD........", ".........D.........."], schew2:  ["..K..............K..", ".KCK............KCK.", ".KPCK..........KCPK.", ".KPPCKKKKKKKKKKCPPK.", ".KCCCCCCccccCCCCCCK.", "KCCCCCCCCccCCCCCCCCK", "KCCCCCCCCCCCCCCCCCCK", "KCCCGGCCCCCCCCGGCCCK", "KCCGCCGCCCCCCGCCGCCK", "KCCCCCCCWNNWCCCCCCCK", "KCCCCWWWWNNWWWWCCCCK", "KCCCWWWWWWWWWWWWCCCK", ".KCWWWWWWmmWWWWWWCK.", "..KWWWWWWgSYWWWWWK..", "...KKwwwwgSYwwwKK...", ".........DDg........", "...........D........"], sbody:  ["....KCCCCCCCCCCK....", "...KCCCCWWWWCCCCK...", "..KCCCCWWWWWWCCCCK..", "..KCCCWWWWWWWWCCCK..", ".KCCCCWWWWWWWWCCCCK.", ".KCCCCWWWWWWWWCCCCK.", ".KCCCCWWWWWWWWCCCCK.", ".KCCCCCWWWWWWCCCCCK.", ".KCCKWWWKCCKWWWKCCK.", "..KKWWWWWKKWWWWWKK..", "....wwwww..wwwww...."], sround:  ["......KCCCCCCCCCCK......", "...KKCCCWWWWWWWWCCCKK...", "..KCCCWWWWWWWWWWWWCCCK..", ".KCCCWWWWWWWWWWWWWWCCCK.", "KCCCWWWWWWWWWWWWWWWWCCCK", "KCCCWWWWWWWWWWWWWWWWCCCK", "KCCCWWWWWWWWWWWWWWWWCCCK", "KCCCwWWWWWWWWWWWWWWwCCCK", ".KCCCwWWWWWWWWWWWWwCCCK.", ".KCKWWWKwwwwwwwwKWWWKCK.", "..KWWWWWKKKKKKKKWWWWWK..", "...wwwww........wwwww..."], sbulge:  ["......KCCCCCCCCCCK......", "...KKCCCWWWWWWWWCCCKK...", "..KCCCWWWWWWWWWWWWCCCKK.", ".KCCCWWWWWWWWWWWwwwWCCCK", "KCCCWWWWWWWWWWWwWWWWwCCK", "KCCCWWWWWWWWWWWwWWWWwCCK", "KCCCWWWWWWWWWWWWwwwwWCCK", "KCCCwWWWWWWWWWWWWWWwCCCK", ".KCCCwWWWWWWWWWWWWwCCCK.", ".KCKWWWKwwwwwwwwKWWWKCK.", "..KWWWWWKKKKKKKKWWWWWK..", "...wwwww........wwwww..."], stail1:  [".KWWWK...", "KWWWWCK..", ".KwWKCCK.", "..KK.KCCK", "......KCK", "......KCK", "......KCK", "......KCK", ".....KCCK", "....KCCK.", "KKKKCCCK.", "CCCCCCK..", "CCCCKK...", "KKKK....."], stail2:  ["...KKK...", "..KWWWK..", "..KWWWWK.", "...KwWCK.", "....KCCK.", ".....KCCK", "......KCK", "......KCK", ".....KCCK", "....KCCK.", "KKKKCCCK.", "CCCCCCK..", "CCCCKK...", "KKKK....."], swalk1:  ["..KKKKKKKKKKKKKKKKK.....", ".KccccccccccccccccCKK...", "KCCCCCCCCCCCCCCCCCCCCK..", "KCCCCCCCCCCCCCCCCCCCCCK.", "KCCCCCCCCCCCCCCCCCCCCCK.", "KCCCCWWWWWWWWWWWCCCCCCK.", ".KCCCKKKKKKKKKKKCCCKCCK.", ".KCCKKCCK.....KCCK.KCCK.", "KCCK..KCCK...KCCK...KCCK", "KWWK..KWWK...KWWK...KWWK"], swalk2:  ["..KKKKKKKKKKKKKKKKK.....", ".KccccccccccccccccCKK...", "KCCCCCCCCCCCCCCCCCCCCK..", "KCCCCCCCCCCCCCCCCCCCCCK.", "KCCCCCCCCCCCCCCCCCCCCCK.", "KCCCCWWWWWWWWWWWCCCCCCK.", ".KCCCCKKKKKKKKKKCCCCCCK.", "..KCCCCK.......KCCCCK...", "..KCKCCK.......KCKCCK...", "..KWKWWK.......KWKWWK..."], slow1:  ["....KKKKK...............", "..KKcccccKK.............", ".KcCCCCCCCcKKK..........", "KCCCCCCCCCCCCcKKKK......", "KCCCCCCCCCCCCCCCCCKKK...", "KCCCCCCCCCCCCCCCCCCCCK..", "KCCCCCCCWWWWWCCCCCCCCCK.", ".KCCCCKKKKKKKKKCCCCCCCK.", ".KCCCK.......KCCCCCCCCCK", ".KWWWK.......KWWWWKWWWWK"], slow2:  [".....KKKKK..............", "...KKcccccKK............", "..KcCCCCCCCcKK..........", ".KCCCCCCCCCCCcKKKK......", ".KCCCCCCCCCCCCCCCCKKK...", ".KCCCCCCCCCCCCCCCCCCCK..", ".KCCCCCCWWWWWCCCCCCCCCK.", "..KCCCKKKKKKKKKCCCCCCCK.", "..KCCCK......KCCCCCCCCCK", "..KWWWK......KWWWWKWWWWK"], sleap:  ["......KKKKKKKKKKKKKK......", "....KKccccccccccccccKKK...", "..KKCCCCCCCCCCCCCCCCCCCKK.", "KKCCCCCCCCCCCCCCCCCCCCCCCK", "KCCCCKCCCWWWWWWWWCCCCKCCCK", "KWWKKCCCCKKKKKKKKKCCCKKCCW", "KWK.KCCKK.........KKCCCKWW", ".K..KWWK............KCCWK.", "....KKK..............KWWK."], sback1:  ["KWK.......", "KWWK......", "KWCK......", ".KCCK.....", "..KCCK....", "...KCCKKKK", "....KCCCCC", ".....KKCCC", ".......KKK"], sback2:  [".KWWK.....", "KWWWK.....", "KCCK......", "KCCK......", ".KCCK.....", "..KCCKKKKK", "...KCCCCCC", "....KKCCCC", "......KKKK"]}, SC = {K:  "#211e2a", C:  "#393643", c:  "#514d5e", W:  "#fbf7ee", w:  "#d6cec6", E:  "#3f8a4a", G:  "#93d98c", k:  "#120f18", H:  "#ffffff", P:  "#f5a3ab", N:  "#ec8088", m:  "#6b5560", Y:  "#ffd93b", g:  "#c3cc3e", S:  "#dfa827", D:  "#8fa836", T:  "#e86f78"};
  const su = {}, suL = {};
  for (const k in SU) { su[k] = spr(SU[k], SC); suL[k] = flip(su[k]); }
  /** Draws both. x is the left edge of Leymona's 18 pixels, y the ground, s the seconds since the cat came near (before that it walks in). */
  function sultan(x, y, s, t) {
    const ease = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
    const put = (n, dx, dy, left) => { const i = (left ? suL : su)[n]; g.drawImage(i, Math.round(left ? cat + 44 - dx - i.width : cat + dx), Math.round(y - 34 + dy)); };
    const step = (r) => Math.floor((s + 90) * r) % 2 + 1;
    const side = (body, head, dip, left) => { put("sback" + step(2.5), 1, 14 + (body[1] === "l" ? 1 : 0), left); put(body, 8, 24, left); put(head, 21, 15 + dip, left); };
    const sit = (body, head, dip, shake) => { put("stail" + step(1.6), 26 + (body === "sbody" ? 0 : 2), 18); put(body, (body === "sbody" ? 8 : 6) + shake, body === "sbody" ? 23 : 22); put(head, 8 + shake, 9 + dip); };
    let cat = x - 9;
    // Leymona: dances, sees him too late, is gone, flies out again and comes back when the cat has left
    if (s < 3.3) leymona(x, y, t, s < 2.9, false);
    else if (s < 3.72) { leymona(x, y - 2, t, false, false); px(x + 8, y - 32, "#ffffff", 2, 5); px(x + 8, y - 25, "#ffffff", 2, 2); }
    // Sultan
    if (s < 2.2) { cat = x - 112 + (s < 0 ? 40 * s : 48 * (s / 2.2)); side("swalk" + step(7), "shunt", (s + 90) * 7 % 2 < 1 ? 0 : 1); }
    else if (s < 3.4) { cat = x - 64; side("slow" + step(s < 2.7 ? 2 : 9), "shunt", 4); }
    else if (s < 3.74) { const f = (s - 3.4) / 0.34; cat = x - 64 + 52 * f; const up = Math.round(Math.sin(f * Math.PI * 0.8) * 16); put("sback1", 1, 14 - up); put("sleap", 8, 21 - up); put("sopen", 22, 11 - up); }
    else if (s < 5.4) sit("sbody", "schew" + step(5), s * 5 % 1 < 0.5 ? 0 : 1, 0);
    else if (s < 5.75) sit("sbody", "shappy", 1, 0);
    else if (s < 7.1) sit("sround", s < 5.95 ? "swide" : "shappy", s < 5.95 ? -1 : 0, 0);
    else if (s < 8) sit(s * 6 % 1 < 0.5 ? "sbulge" : "sround", "swide", 0, Math.floor(s * 14) % 2);
    else if (s < 8.35) sit("sround", "sopen", -1, 0);
    else if (s < 9.4) sit("sbody", s < 8.9 ? "shead" : "shappy", 0, 0);
    else { cat = x - 9 - 105 * ((s - 9.4) / 2.2); side("swalk" + step(7), "shappy", (s + 90) * 7 % 2 < 1 ? 0 : 1, true); }
    if (s >= 8.05) {
      const f = Math.min(1, (s - 8.05) / 0.5), far = f < 1 ? 38 * f : 38 * (1 - ease(9.9, 10.9, s));
      const lift = f < 1 ? 16 * (1 - f) + 22 * Math.sin(f * Math.PI) : 0;
      if (s > 10.95) leymona(x, y, t, true, false); else leymona(x + far, y - lift, t, f < 1 || s < 9.4 && s * 3 % 1 < 0.5, false);
      if (f >= 1 && s < 9.3) for (const i of [0, 1, 2]) px(x + far + 1 + i * 5, y - 27 - (i === 1 ? 2 : 0), "#ee6f55", 2, 2 + Math.floor(s * 8 + i) % 2);
    }
    // feathers
    for (let i = 0; i < 9; i++) {
      const a = s - (i < 6 ? 3.72 : 8.05), life = 1.1 + (i % 3) * 0.35;
      if (a < 0 || a > life) continue;
      const way = Math.cos(i * 2.4) * 26, high = 14 + (i % 3) * 5, k = a / life;
      px(x + 9 + way * (1 - (1 - k) * (1 - k)) + Math.sin(a * 7 + i) * 2, y - 14 - Math.sin(Math.min(1, k * 1.7) * Math.PI / 2) * high + k * k * (high + 12), ["#ffd93b", "#fff08c", "#c3cc3e"][i % 3], i % 2 ? 2 : 3, i % 2 ? 2 : 1);
    }
  }
  /* the meadow in the evening */
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const back = mk(W, HI, (c) => {
    const dot = (x, y, k, w = 1, h = 1) => { c.fillStyle = k; c.fillRect(x, y, w, h); };
    const sky = ["#1a1a3c", "#25234d", "#383061", "#533d70", "#77507c", "#a16680", "#cf8881"];
    for (let y = 0; y < GROUND; y++) for (let x = 0; x < W; x++) { const f = y / GROUND * (sky.length - 1.001); dot(x, y, sky[Math.floor(f) + (f % 1 > BAY[(y & 3) * 4 + (x & 3)] ? 1 : 0)]); }
    for (let i = 0; i < 46; i++) dot(H(i, 1) * W | 0, H(i, 2) * GROUND * 0.5 | 0, i % 5 ? "#a9a4c4" : "#ffffff");
    for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (x * x + y * y < 70) dot(W * 0.82 + x | 0, 17 + y, (x + 3) ** 2 + (y - 2) ** 2 < 6 || (x - 3) ** 2 + (y + 3) ** 2 < 4 ? "#e5cfb0" : "#fff0cf");
    // hills, one behind the other
    [["#6a4d7d", 34, 20, 0.021, 1], ["#544269", 20, 14, 0.043, 5]].forEach(([k, base, high, wide, p]) => { for (let x = 0; x < W; x++) { const h = base + Math.round((Math.sin(x * wide + p) + Math.sin(x * wide * 2.3 + p * 2) * 0.5) * high * 0.5); dot(x, GROUND - h, k, 1, h); } });
    for (let i = 0; i < 30; i++) { const x = Math.round(i * W / 29 + H(i, 5) * 6 - 3), h = 13 + (H(i, 6) * 13 | 0); for (let y = 0; y < h; y++) { const w = Math.max(0, Math.round((y % 5 + 1) * 0.6 + y * 0.14)); dot(x - w, GROUND - h + y, "#3a3156", w * 2 + 1); } }
    for (let x = 0; x < W; x++) {
      for (let y = GROUND; y < HI; y++) dot(x, y, y < GROUND + 3 + H(x, 9) * 2 ? (H(x, y) > 0.7 ? "#7fae5c" : "#5e8f49") : H(x >> 1, y) > 0.8 ? "#8c6048" : H(x >> 1, y) < 0.2 ? "#634033" : "#774e3b");
      if (H(x, 3) > 0.75) dot(x, GROUND - 1 - (H(x, 4) * 2 | 0), "#6fa052", 1, 3);
    }
    [[24, "#f6dc62"], [31, "#e86f78"], [212, "#f6dc62"], [96, "#fbf7ee"], [176, "#e86f78"]].forEach(([x, k]) => { dot(x, GROUND - 4, "#4c8f3c", 1, 5); dot(x - 1, GROUND - 6, k, 3, 2); dot(x, GROUND - 7, k); dot(x, GROUND - 5, "#c98a3a"); });
  });
  const X = 138, WALK = 1.8, ALL = 19;
  let raf = 0, seen = false, began = 0;
  function draw(now) {
    raf = seen && !document.hidden ? requestAnimationFrame(draw) : 0;
    if (!began) began = now;
    const t = Math.max(0, now - began) / 1000, s = t % ALL - 2 - WALK;
    g.imageSmoothingEnabled = false;
    g.drawImage(back, 0, 0);
    if (s < -WALK || s > 13.4) leymona(X, GROUND + 1, t, true, false); else sultan(X, GROUND + 1, s, t);
  }
  const wake = () => { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(draw); };
  new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; wake(); }, { rootMargin: "80px" }).observe(cv);
  document.addEventListener("visibilitychange", wake);
})();
