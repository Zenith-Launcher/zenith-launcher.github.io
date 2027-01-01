/* Vampire Client website: download buttons, the counter, pictures with tabs, the skin painter and the moving night. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const say = t => { $('#live').textContent = t; };

  /* ---------- download ---------- */
  $$('.dl').forEach(a => a.addEventListener('click', () => {
    say('Download started'); if ('dl' in a.dataset) hit('setup');
    const l = a.querySelector('b'), s = a.querySelector('small'); if (a.classList.contains('go')) return;
    const was = [l.textContent, s.textContent]; a.style.minWidth = a.offsetWidth + 'px'; a.classList.add('go'); l.textContent = 'On its way'; s.textContent = 'Check your downloads';
    setTimeout(() => { a.classList.remove('go'); a.style.minWidth = ''; l.textContent = was[0]; s.textContent = was[1]; }, 4200);
  }));
  $('.mini').addEventListener('click', () => hit('setup'));
  $$('.also a').forEach(a => a.addEventListener('click', () => hit('exe')));

  /* ---------- download counter ----------
     This site has no server. GitHub counts how often a file of a release is loaded, so the first download of a browser
     also loads a tiny text file there. No names, no cookies, only the number. */
  const REPO = 'Zenith-Launcher/zenith-launcher.github.io', SINCE = '31 December 2026', live = location.hostname === 'zenith-launcher.github.io';
  let total = null;
  /* GitHub answers only 60 questions an hour for one internet address. After that the page takes the small file that our job on GitHub writes. */
  window.ZBackend = () => fetch('https://raw.githubusercontent.com/zenith-launcher/zenith-launcher.github.io/backend/site.json').then(r => r.ok ? r.json() : Promise.reject());
  function paintCount(n) { $$('[data-count]').forEach(p => { p.querySelector('b').textContent = n.toLocaleString('en-US'); p.querySelector('span').textContent = `${n === 1 ? 'download' : 'downloads'} since ${SINCE}`; }); }
  // One word stays in the browser, so that closing the page and pressing again is still one person (see privacy.html). It is the same for everybody and never sent.
  const MARK = 'zenith-counted'; let counted = false;
  try { counted = localStorage.getItem(MARK) === 'yes'; } catch (e) { /* no storage: then it counts once until the page is closed */ }
  const mark = on => { counted = on; try { if (on) localStorage.setItem(MARK, 'yes'); else localStorage.removeItem(MARK); } catch (e) { /* no storage */ } };
  function hit(file) {
    if (counted || !live) return;
    mark(true);
    fetch(`https://github.com/${REPO}/releases/download/downloads/${file}.txt`, { mode: 'no-cors', cache: 'no-store', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => mark(false)); // no internet: the next press counts
    if (total !== null) { paintCount(++total); $$('[data-count]').forEach(p => { p.classList.remove('up'); void p.offsetWidth; p.classList.add('up'); }); }
  }
  fetch(`https://api.github.com/repos/${REPO}/releases/tags/downloads`).then(r => r.ok ? r.json() : Promise.reject()).then(j => j.assets.reduce((n, a) => n + a.download_count, 0)).catch(() => window.ZBackend().then(j => j.downloads)).then(n => {
    total = n; const t0 = performance.now(), end = total;
    (function step(now) { const t = Math.min(1, Math.max(0, (now - t0) / 900)); if (total !== end) return; paintCount(Math.round(end * (1 - (1 - t) ** 3))); if (t < 1) requestAnimationFrame(step); })(t0);
  }).catch(() => {});

  /* ---------- tabs over one picture ---------- */
  const LAUNCHER = [
    ['home3', 'Red moon', 'The moon is the Play button. Arrows left and right go to your other instances.', 'Vampire Client home screen: a big red moon with a play sign behind dark mountains, and the instance Aurora Survival'],
    ['home1', 'Big picture', 'The instance you play fills the window, and all the others wait below.', 'Home screen with mountains and a red moon over the whole window, a Play button and a row of instances at the bottom'],
    ['home2', 'Side bar', 'Everything in reach on the left, with your worlds and instances beside it.', 'Home screen with a side bar, the last worlds and pictures of all instances'],
    ['browse', 'Browse', 'Mods, packs, shaders and servers, from Modrinth and CurseForge. On the right is what you already have.', 'Browse page: mods in two columns and the icons of all installed mods on the right'],
    ['instance', 'Instance', 'Every instance keeps its own version, loader, mods, worlds and memory. Switch a mod off without deleting it.', 'An instance with its list of 37 mods, switches and update buttons'],
    ['skins', 'Skins', 'Your saved skins. Pick one, watch it move, then wear it.', 'Skins page: five saved skins and a large 3D player in front of a red moon'],
    ['editor', 'Skin editor', 'Paint straight onto the 3D model, also while it moves.', 'Skin editor with painting tools and colours below a 3D player'],
    ['maker', 'Pack maker', 'Make your own resource pack. Pick an item, block or mob and paint it in 3D.', 'Resource pack maker with a blue creeper in the middle'],
  ];
  const GAME = [
    ['g1', 'The menu', 'Press Right Shift. Groups on the left, modules in the middle, and the settings of the one you picked on the right. If you just type, it searches.', 'The Right Shift menu in Minecraft: a smooth grey window with groups, a list of 68 modules with switches, and the settings of the FPS display'],
    ['g1b', '18 looks', 'Want another menu? Open Style and click one of 18. It changes at once.', 'The Style page with small pictures of the menus: Middle, Window, Sheet, Three columns, Bubbles, Tiles and more'],
    ['g1c', 'Wardrobe', 'Thirty sets, and every piece on its own. All of them are free.', 'The wardrobe with weapon skins and a player dressed as a viking'],
    ['g2', 'Window', 'Another look for the menu: cards in the middle, settings on the side.', 'The menu as a window with a side bar, cards and the settings of one module'],
    ['g3', 'Sheet', 'This one comes up from below, and you keep seeing the game.', 'The menu as a sheet at the bottom with the game above it'],
    ['t2', 'Title screen', 'Minecraft opens under the red moon. Continue brings you back to your last server.', 'The title screen of Minecraft with a red moon, mountains and the buttons Singleplayer and Multiplayer'],
    ['t1', 'Title, with a panel', 'Or with all buttons on the left. You choose in Settings, under Look.', 'The title screen with a grey panel on the left and the red moon on the right'],
    ['mc', "Minecraft's menus", "Options, worlds and servers get the same smooth grey. It is a normal resource pack, and you can switch it off.", "Minecraft's own options screen with smooth grey buttons"],
  ];
  const RECORDER = [
    ['rec-edit', 'Edit', 'Cut, slow down, add text and effects. Everything saves by itself.', 'The editor of Vampire Recorder: a sword fight with a white text in it, and a timeline with text, effects, clips and sound'],
    ['rec-home', 'Record', 'Open Minecraft, and the big red button turns on. The keys also work while this window is closed.', 'The first page: a Record button, an Instant replay button with lengths from 15 seconds to 5 minutes, and the newest clips'],
    ['rec-clips', 'Clips', 'Every clip says why it was saved. Find kills, deaths, totems and marked moments with one click.', 'All clips in a grid with labels like Kill, Totem and Death'],
    ['rec-share', 'Share', 'Pick where it goes, press the button, and paste it.', 'The Share window with Discord, TikTok and Shorts, YouTube and Small file, and the button Make it and copy'],
    ['rec-instant', 'Instant replay', 'It always knows the last moments. Choose how long, and what is saved by itself.', 'Settings for Instant replay with switches for kills, deaths and totems'],
    ['rec-mic', 'Mic', 'Clean your voice, or change it.', 'Settings for the mic: volume, remove noise, voice style, bass and clearness, voice changer'],
    ['rec-keys', 'Keys', 'Click a key, then press the one you want.', 'Settings for the keys: start and stop, save the last moments, mark this moment and more'],
  ];
  const ANIMATOR = [
    ['ani-animate', 'Animate', 'Click a ready move, or grab a hand and drag it. The timeline below shows every key.', 'Vampire Animator: two players with swords in an arena, ready moves on the left and a timeline with shots, keys and effects below'],
    ['ani-start', 'Start', 'New, or one of four ready scenes.', 'The first page of Vampire Animator with the ready scenes Sword fight, Boss attack, Clash and Talk scene'],
    ['ani-build', 'Build', 'Blocks, people, mobs, items, effects and lights. Six ready worlds save you the digging.', 'Building: a grid of blocks on the left, two players in a cherry grove, and skin, items and armor on the right'],
    ['ani-camera', 'Camera', 'Nine ready shots. Or fly the camera with W A S D and use what you see.', 'The camera page: a close-up of a player with ready shots on the left and zoom, blur and focus on the right'],
    ['ani-look', 'Look', 'One click changes the whole mood. Then set sun, fog and glow yourself.', 'The look page: a boss in a world of fire, with looks like Golden hour, Night and Storm on the left'],
    ['ani-magic', 'Magic', 'Stone, cracks, light, shadow. It happens to the person you picked, from the moment you are at.', 'The Magic tab with effects like Turn to stone, Crack and Break apart'],
    ['ani-textures', 'Textures', 'All textures of a version, to look at, use or save as a picture.', 'A grid of Minecraft block textures with a list of versions from 1.7 to 1.21'],
    ['ani-export', 'Export', 'Pick the quality and the size, press Make video.', 'The export page: Fast, Great and Cinema quality, size, frames per second and the button Make video'],
  ];
  function gallery(tabs, fig, list, src) {
    const shot = fig.querySelector('.frame img'), over = new Image(), cap = fig.querySelector('figcaption p'), pics = {}; let cur = 0;
    over.className = 'over'; over.alt = ''; shot.after(over);
    tabs.innerHTML = list.map((s, i) => `<button role="tab" id="tab-${s[0]}" aria-controls="${fig.id}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${s[1]}</button>`).join('');
    shot.alt = list[0][3]; cap.textContent = list[0][2];
    const load = s => { if (!pics[s[0]]) { pics[s[0]] = new Image(); pics[s[0]].src = src(s[0]); } return pics[s[0]]; };
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); list.forEach(load); } }, { rootMargin: '900px' }).observe(fig);
    async function show(n) {
      if (n === cur) return; const s = list[n], i = load(s); cur = n;
      [...tabs.children].forEach((b, k) => { b.setAttribute('aria-selected', k === n); b.tabIndex = k === n ? 0 : -1; });
      try { await i.decode(); } catch (e) { /* it shows when it is there */ } if (cur !== n) return;
      over.src = shot.currentSrc || shot.src; over.classList.add('on'); shot.src = i.src; shot.alt = s[3]; cap.textContent = s[2];
      requestAnimationFrame(() => requestAnimationFrame(() => over.classList.remove('on')));
    }
    tabs.addEventListener('click', e => { const i = [...tabs.children].indexOf(e.target.closest('button')); if (i >= 0) show(i); });
    tabs.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); show((cur + d + list.length) % list.length); tabs.children[cur].focus(); });
  }
  const own = n => `assets/night/${n}.webp?v=2`, ofApp = n => `assets/shots/apps/${n}.webp?v=2`;
  gallery($('#inside .tabs'), $('#screen'), LAUNCHER, own); gallery($('#game .tabs'), $('#gameScreen'), GAME, own);
  gallery($('#recorder .tabs'), $('#recScreen'), RECORDER, ofApp); gallery($('#animator .tabs'), $('#aniScreen'), ANIMATOR, ofApp);

  /* ---------- paint the skin ---------- */
  const COLORS = [['#d92f42', 'Red'], ['#1b1c1e', 'Black'], ['#6b7178', 'Grey'], ['#f0f1f2', 'White'], ['#f2c07a', 'Gold'], ['#4f9e63', 'Green'], ['#4b82c9', 'Blue'], ['#8a62bd', 'Violet']];
  let color = COLORS[0][0];
  const sw = $('#swatches'); sw.innerHTML = COLORS.map(([c, n], i) => `<button type="button" role="radio" aria-checked="${!i}" aria-label="${n}" title="${n}" style="--c:${c}"></button>`).join('');
  sw.addEventListener('click', e => { const i = [...sw.children].indexOf(e.target.closest('button')); if (i < 0) return; color = COLORS[i][0]; [...sw.children].forEach((b, k) => b.setAttribute('aria-checked', k === i)); });
  const tex = document.createElement('canvas'); tex.width = tex.height = 64; const tg = tex.getContext('2d'), orig = new Image(), cv = $('#skin');
  const model = window.createSkinPreview(cv, { onPaint(kind, x, y) { if (kind === 'up') return; tg.fillStyle = color; tg.fillRect(x, y, 1, 1); model.setSkinCanvas(tex); } });
  const wear = () => { tg.clearRect(0, 0, 64, 64); tg.drawImage(orig, 0, 0); model.setSkinCanvas(tex); model.renderOnce(); };
  orig.onload = wear; orig.src = window.ZD.skin;
  const MOVES = ['Idle', 'Walk', 'Run', 'Wave', 'Dance', 'Spin'], mv = $('#moves');
  mv.innerHTML = MOVES.map((m, i) => `<button type="button" aria-pressed="${!i}">${m}</button>`).join('') + '<button type="button" data-reset>Start over</button>';
  mv.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.reset !== undefined) { wear(); return; } model.setAnim(b.textContent.toLowerCase()); [...mv.children].forEach(k => k.dataset.reset === undefined && k.setAttribute('aria-pressed', k === b)); });
  model.setYaw(-.45);
  new IntersectionObserver(([e]) => e.isIntersecting ? model.start() : model.stop(), { rootMargin: '80px' }).observe(cv);

  /* ---------- the moon goes down while you leave, and comes up at the end ---------- */
  const nav = $('#nav'), top = $('#top'), end = $('#download'), links = $$('.nav nav a'), places = links.map(a => $(a.getAttribute('href'))); let tick = 0;
  function scroll() {
    tick = 0; const y = scrollY, h = innerHeight;
    if (y < h * 1.2) top.style.setProperty('--sink', y * .42 + 'px');
    const e = end.getBoundingClientRect(); if (e.top < h) end.style.setProperty('--sink', Math.max(0, e.bottom - h) * .55 + 'px');
    nav.classList.toggle('solid', y > h * .55);
    let here = -1; places.forEach((p, i) => { if (p.getBoundingClientRect().top < h / 2) here = i; }); if (e.top < h / 2) here = -1;
    links.forEach((a, i) => i === here ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }
  addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(scroll); }, { passive: true }); addEventListener('resize', scroll); scroll();
})();
