/* Zenith website: buttons, screens, skin painter, depth readout. */
(function () {
  'use strict';

  /* Both files live in the download folder. To update, replace them and keep the same names. */
  const DOWNLOAD_URL = 'download/Zenith-Setup.exe';

  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], Z = window.ZWorld;
  const say = t => { $('#live').textContent = t; };

  /* ---------- download ---------- */
  $$('[data-dl], [data-app]').forEach(a => {
    const main = 'dl' in a.dataset; if (main) a.href = DOWNLOAD_URL;   // the Recorder and the Animator have files of their own
    a.addEventListener('click', () => {
      const b = a.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + scrollY;
      for (let i = 0; i < 5; i++) Z.puffPage(b.left + b.width * (i + .5) / 5, y + (i % 2 ? 0 : b.height), 12);
      Z.power(); say('Download started'); if (main) hit('setup');
      const l = a.querySelector('.lbl b'); if (!l || a.classList.contains('go')) return;
      const s = a.querySelector('small'), was = [l.textContent, s.textContent];
      a.style.width = b.width + 'px'; a.classList.add('go'); l.textContent = 'On its way'; s.textContent = 'Check your downloads';
      setTimeout(() => { a.classList.remove('go'); a.style.width = ''; l.textContent = was[0]; s.textContent = was[1]; }, 4200);
    });
  });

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
  $$('[data-count] img').forEach(i => { i.src = Z.tile('stone:gold', 1); });
  fetch(`https://api.github.com/repos/${REPO}/releases/tags/downloads`).then(r => r.ok ? r.json() : Promise.reject()).then(j => j.assets.reduce((n, a) => n + a.download_count, 0)).catch(() => window.ZBackend().then(j => j.downloads)).then(n => {
    total = n;
    const t0 = performance.now(), end = total; // counts up once, in steps like everything else here
    (function step(now) { const t = Math.min(1, Math.max(0, (now - t0) / 900)); if (total !== end) return; paintCount(Math.round(end * (1 - (1 - t) ** 3))); if (t < 1) requestAnimationFrame(step); })(t0);
  }).catch(() => {});

  /* ---------- launcher screens, with a block-by-block change ---------- */
  const SCREENS = [
    ['home', 'Home', 'Pick an instance from the hotbar and press Play. If the right Java is missing, Zenith downloads it for you.', 'Zenith home screen: a pixel-art mountain at night, the instance name, a big gold Play button and a hotbar of instances'],
    ['isles', 'Sky isles', 'The second home scene: a windmill on a floating island, above a sea of clouds at sunset. Choose it in Settings, under Look.', 'Zenith home screen with floating islands, a windmill and a waterfall above sunset clouds'],
    ['forge', 'Ember forge', 'The third one: a furnace beside lava falls, deep underground. Your own skin stands by the fire in every scene.', 'Zenith home screen in a dark cavern with lava falls, basalt pillars and a burning furnace'],
    ['browse', 'Browse', 'Mods, packs and shaders from Modrinth and CurseForge, with everything you already have in the inventory beside them.', 'Browse screen: mods with Install buttons, and an inventory panel showing the icons of every installed mod'],
    ['instance', 'Instances', 'Each instance keeps its own version, loader, mods, worlds and memory. Find a mod by typing, or switch it off without deleting it.', 'Instance screen: a search field above a list of installed mods with on and off switches'],
    ['skins', 'Skins', 'Your saved skins, one campfire. Pick one, watch it move, then wear it on your account.', 'Skins screen: a library of five skins beside a large 3D character standing by a campfire'],
    ['maker', 'Pack maker', 'Make your own resource pack. Pick an item, block or mob, paint it in 3D, then switch the pack on in your instance.', 'Resource pack maker: a recoloured 3D creeper in the middle, a grid of mob textures on the left and painting tools below'],
    ['editor', 'Skin editor', 'Paint straight onto the moving 3D model. Tools and colours sit in two hotbars.', 'Skin editor: a 3D character with a hotbar of painting tools and a hotbar of colours'],
  ];
  /** Tabs over one picture. Each entry: file, tab, text below, description. The pictures load when somebody comes near. */
  function gallery(tabs, fig, list, src) {
    const shot = fig.querySelector('.frame img'), melt = fig.querySelector('canvas'), cap = fig.querySelector('figcaption p'), mg = melt.getContext('2d'), pics = {}; let cur = 0, run = 0;
    tabs.innerHTML = list.map((s, i) => `<button role="tab" id="tab-${s[0]}" aria-controls="${fig.id}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${s[1]}</button>`).join('');
    shot.alt = list[0][3]; cap.textContent = list[0][2];
    const load = s => { if (!pics[s[0]]) { pics[s[0]] = new Image(); pics[s[0]].src = src(s[0]); } return pics[s[0]]; };
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); list.forEach(load); } }, { rootMargin: '900px' }).observe(fig);
    function show(n) {
      if (n === cur) return; const old = load(list[cur]), s = list[n]; cur = n; const id = ++run;
      [...tabs.children].forEach((b, i) => { b.setAttribute('aria-selected', i === n); b.tabIndex = i === n ? 0 : -1; });
      melt.width = 1280; melt.height = 800; if (old.complete) mg.drawImage(old, 0, 0, 1280, 800);
      shot.src = load(s).src; shot.alt = s[3]; cap.textContent = s[2];
      const cells = []; for (let y = 0; y < 13; y++) for (let x = 0; x < 20; x++) cells.push([x, y, x * 9 + Math.random() * 150]);
      const t0 = performance.now(); (function step(now) { if (id !== run) return; const t = now - t0; for (let i = cells.length; i--;) if (cells[i][2] < t) { mg.clearRect(cells[i][0] * 64, cells[i][1] * 64, 64, 64); cells.splice(i, 1); } if (cells.length) requestAnimationFrame(step); })(t0);
    }
    tabs.addEventListener('click', e => { const i = [...tabs.children].indexOf(e.target.closest('button')); if (i >= 0) show(i); });
    tabs.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); show((cur + d + list.length) % list.length); tabs.children[cur].focus(); });
  }
  gallery($('#inside .tabs'), $('#screen'), SCREENS, n => `assets/shots/${n}.webp?v=9`);

  /* ---------- the Recorder and the Animator ---------- */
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
  const ofApp = n => `assets/shots/apps/${n}.webp?v=2`;
  gallery($('#recorder .tabs'), $('#recScreen'), RECORDER, ofApp); gallery($('#animator .tabs'), $('#aniScreen'), ANIMATOR, ofApp);
  $$('[data-tile]').forEach((i, n) => { i.src = Z.tile(i.dataset.tile, n % 4); });

  /* ---------- 1.2 against 1.3 ---------- */
  const PAIRS = [['home', 'home', 'Home'], ['browse', 'browse', 'Browse'], ['instance', 'instance', 'Instances'], ['skins', 'editor', 'Skin editor']];
  const box = $('#compare'), range = $('#cmp'), ct = $('#cmpTabs'); let touched = false;
  const slide = v => { range.value = v; const n = Math.round(v / 1.25) / 80; box.style.setProperty('--x', n * 100 + '%'); box.style.setProperty('--n', n); };
  ct.innerHTML = PAIRS.map((p, i) => `<button type="button" aria-pressed="${!i}">${p[2]}</button>`).join('');
  function pair(i) {
    [...ct.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    $('#was').src = `assets/shots/before/${PAIRS[i][0]}.webp`; $('#now').src = `assets/shots/${PAIRS[i][1]}.webp?v=9`;
    $('#was').alt = `${PAIRS[i][2]} in version 1.2`; $('#now').alt = `${PAIRS[i][2]} in version 1.3`;
  }
  ct.addEventListener('click', e => { const i = [...ct.children].indexOf(e.target.closest('button')); if (i >= 0) pair(i); });
  range.addEventListener('input', () => { touched = true; slide(+range.value); });
  range.addEventListener('pointerdown', () => { touched = true; });
  pair(0); slide(100);
  new IntersectionObserver(([e], o) => { // the new look sweeps in the first time you get here
    if (!e.isIntersecting) return; o.disconnect(); const t0 = performance.now();
    (function step(now) { if (touched) return; const t = Math.min(1, Math.max(0, (now - t0 - 500) / 1100)); slide(100 - 50 * (1 - (1 - t) ** 3)); if (t < 1) requestAnimationFrame(step); })(t0);
  }, { threshold: .55 }).observe(box);
  const NOTES = [
    ['amethyst', 'Your pack is an inventory', 'Every mod you have, with its real icon, right beside Browse. A gold square means there is an update.'],
    ['gold', 'Instances in a hotbar', 'Each one gets its own block. Press 1 to 9 to pick, then hit the big gold button.'],
    ['ember', 'You, by the campfire', 'The player on the home screen wears your skin. The mountain, caves and railway move behind every page.'],
    ['silver', 'Fixed along the way', 'Mods you added by hand now get their real name and icon, and new Minecraft versions are no longer labelled Old.'],
  ];
  $('#notes').innerHTML = NOTES.map(([k, h, p], i) => `<li><img src="${Z.tile('stone:' + k, i)}" alt=""><h3>${h}</h3><p>${p}</p></li>`).join('');

  /* ---------- paint the skin ---------- */
  const COLORS = [['#f2c07a', 'Gold'], ['#e58fb4', 'Rose'], ['#b98ae6', 'Violet'], ['#7fb4ff', 'Sky'], ['#6fe7d8', 'Mint'], ['#e2603e', 'Ember'], ['#ffffff', 'White'], ['#1b1926', 'Ink']];
  let color = COLORS[0][0];
  const sw = $('#swatches'); sw.innerHTML = COLORS.map(([c, n], i) => `<button type="button" role="radio" aria-checked="${!i}" aria-label="${n}" title="${n}" style="--c:${c}"></button>`).join('');
  const choose = i => { color = COLORS[i][0]; [...sw.children].forEach((b, k) => b.setAttribute('aria-checked', k === i)); };
  sw.addEventListener('click', e => { const i = [...sw.children].indexOf(e.target.closest('button')); if (i >= 0) choose(i); });
  const tex = document.createElement('canvas'); tex.width = tex.height = 64; const tg = tex.getContext('2d'), orig = new Image(), cv = $('#skin');
  const model = window.createSkinPreview(cv, { onPaint(kind, x, y) { if (kind === 'up') return; tg.fillStyle = color; tg.fillRect(x, y, 1, 1); model.setSkinCanvas(tex); } });
  const wear = () => { tg.clearRect(0, 0, 64, 64); tg.drawImage(orig, 0, 0); model.setSkinCanvas(tex); model.renderOnce(); };
  orig.onload = wear; orig.src = window.ZD.skin;
  const MOVES = ['Idle', 'Walk', 'Run', 'Wave', 'Dance', 'Spin'], mv = $('#moves');
  mv.innerHTML = MOVES.map((m, i) => `<button type="button" aria-pressed="${!i}">${m}</button>`).join('') + '<button type="button" data-reset>Start over</button>';
  mv.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.reset !== undefined) { wear(); return; } model.setAnim(b.textContent.toLowerCase()); [...mv.children].forEach(k => k.dataset.reset === undefined && k.setAttribute('aria-pressed', k === b)); });
  model.setYaw(-.45);
  new IntersectionObserver(([e]) => e.isIntersecting ? model.start() : model.stop(), { rootMargin: '80px' }).observe(cv);

  /* ---------- loaders, ore list, minecarts ---------- */
  const icon = (map, pal) => Z.sprite(map, pal).toDataURL();
  const LOADERS = [
    ['Vanilla', ['....gggg....', '..ggGGggGg..', 'gGggggGgggGg', 'ggGGggggGggg', 'dggggGgggggD', 'ddgggggggGDD', 'dedggggGDDED', 'dddedgDDDDDD', 'deddddDEDDED', 'ddddedDDDDDD', '..ddddDDED..', '....ddDD....'], { g: '#8fc06a', G: '#a8d680', d: '#9a6c50', e: '#7d5440', D: '#6c4638', E: '#57372e' }],
    ['Fabric', ['......kkk...', '.....kwwwk..', '....kwwwwwk.', '...kwwcwwwwk', '..kwwwwcwwk.', '.kwwwwwwwk..', 'kwwcwwwwk...', 'kwwwcwwk....', '.kwwwwk.....', '..ktwk......', '...kk.......', '............'], { k: '#5e503f', w: '#e6d8b8', c: '#c2ae86', t: '#b39c72' }],
    ['Quilt', ['aaaakbbbbkcc', 'aAaakbBbbkcC', 'aaAakbbBbkcc', 'kkkkkkkkkkkk', 'ddddkeeeekaa', 'dDddkeEeekaA', 'ddDdkeeEekaa', 'kkkkkkkkkkkk', 'bbbbkccccked', 'bBbbkcCcckdD', 'bbBbkccCckdd', 'kkkkkkkkkkkk'], { k: '#221d33', a: '#b068d8', A: '#d9a0f5', b: '#5a9ee6', B: '#9acbff', c: '#e58fb4', C: '#ffc4dc', d: '#f2c07a', D: '#ffe2b0', e: '#68c8b0', E: '#a8f0dc' }],
    ['Forge', ['............', 'hhhhhhhhhhhh', 'mmmmmmmmmmml', '.mmmmmmmmml.', '...mmmmml...', '....mmml....', '....mmml....', '...hmmmml...', '..hmmmmmml..', '.hhhhhhhhhh.', '.mmmmmmmmml.', '.llllllllll.'], { h: '#b7bfd4', m: '#7d86a2', l: '#4c5470' }],
    ['NeoForge', ['..o......o..', '.oO.o..o.Oo.', '.oOoo..ooOo.', 'hhhhhhhhhhhh', 'mmmmmmmmmmml', '..mmmmmmml..', '....mmml....', '....mmml....', '...hmmmml...', '.hhhhhhhhhh.', '.mmmmmmmmml.', '.llllllllll.'], { o: '#f07a4c', O: '#ffd08a', h: '#e8d0b8', m: '#b0805e', l: '#6c4638' }],
  ];
  $('#hotbar').innerHTML = LOADERS.map(([n, m, p]) => `<li><img src="${icon(m, p)}" alt="">${n}</li>`).join('');
  const FEATURES = [
    ['stone:gold', 'Modpacks in one go', 'Open a .zenithpack, a .mrpack or a CurseForge pack and it becomes a new instance, files and settings included.'],
    ['stone:amethyst', 'Drop it on the window', 'Drag in a .jar, a shader or a resource pack. Zenith works out what it is and where it goes.'],
    ['stone:rose', 'A switch for Vulkan', 'Minecraft 1.21 and newer draws with Vulkan itself: with Zenvolt on Fabric, and with Minecraft\'s own from 26.2 on. If your PC can\'t run it, OpenGL comes back.'],
    ['stone:silver', 'Updates when you say so', 'Update one mod, the ones you tick, or all of them at once. Mods you switched off stay off.'],
    ['deep:ember', 'Ctrl K for everything', 'Jump to any page, instance or action without leaving the keyboard.'],
    ['deep:amethyst', 'A second look at your mods', 'Before the game starts, Zenith looks for known Minecraft malware and asks you about mods it can\'t identify.'],
  ];
  $('#ores').innerHTML = FEATURES.map(([k, h, p], i) => `<li><img src="${Z.tile(k, i % 4)}" alt=""><h3>${h}</h3><p>${p}</p></li>`).join('');

  const cart = c => icon(['...ccccccc.hhhhhh...', '..cCcccccc.hHhhhh...', '..cccccccccchhhhhh..', 'ssssssssssssssssssss', 'sllllllllllllllllllS', 'smmmmmmmmmmmmmmmmmmS', '.smmmmmmmmmmmmmmmmS.', '.smmddddddddddddmmS.', '.smmmmmmmmmmmmmmmmS.', '..sdddddddddddddSS..', '..SSSSSSSSSSSSSSSS..', '...www........www...', '..wwkww......wwkww..', '...www........www...'], { c: c[1], C: c[0], h: '#9a6c50', H: '#c79570', s: '#9aa2ba', l: '#d5dbea', m: '#7a829c', d: '#5a617a', S: '#4a5068', k: '#1b1926', w: '#aab2c8' });
  const FROM = ['Modrinth App', 'Prism Launcher', 'MultiMC', 'CurseForge', 'Five Launcher', 'Feather', 'Any folder', '.minecraft'], tone = Object.values(Z.ORE);
  const carts = hide => FROM.map((n, i) => `<div class="cart"${hide ? ' aria-hidden="true"' : ''}><b>${n}</b><img src="${cart(tone[[0, 1, 2, 3, 4, 0, 2, 1][i]])}" alt=""></div>`).join('');
  $('#rail').innerHTML = `<div class="train">${carts()}${carts(true)}</div>`;
  $('#rail').style.setProperty('--track', `url(${icon(['ssssssssssssssss', 'SSSSSSSSSSSSSSSS', '..wwww....wwww..', '..wWWw....wWWw..', '..WWWW....WWWW..'], { s: '#c3ccdf', S: '#6c7694', w: '#8a6048', W: '#5c3e34' })})`);

  /* ---------- summit: shaders switch and cursor ---------- */
  const opt = $('#shaders'), hero = $('#top');
  opt.addEventListener('click', () => { const v = opt.getAttribute('aria-pressed') !== 'true', b = opt.getBoundingClientRect(); opt.setAttribute('aria-pressed', v); opt.querySelector('span').textContent = v ? 'On' : 'Off'; Z.setShaders(v, b.left + b.width / 2, b.top + scrollY + b.height / 2); });
  hero.addEventListener('pointermove', e => Z.reveal(e.clientX, e.clientY + scrollY));

  /* ---------- mining ---------- */
  const solidUI = 'a,button,input,details,figure,.who,canvas,#hotbar,.ores li,.notes li,.nav,.rail', bag = {}, words = 'h1,h2,h3,p,small,b';
  addEventListener('pointermove', e => { Z.mouse.x = e.clientX; Z.mouse.y = e.clientY; Z.mouse.free = e.pointerType === 'mouse' && !e.target.closest?.(solidUI + ',' + words); document.body.style.cursor = Z.mouse.free && Z.at(e.clientX, e.clientY + scrollY) ? 'pointer' : ''; }, { passive: true });
  addEventListener('click', e => {
    if (e.target.closest(solidUI + ',' + words) || String(getSelection())) return; const r = Z.mine(e.clientX, e.clientY + scrollY); if (!r || !r.ore) return;
    bag[r.ore] = (bag[r.ore] || 0) + 1; $('#bag').innerHTML = Object.entries(bag).map(([k, n]) => `<span><img src="${Z.tile('stone:' + k, 0)}" alt="">${n}</span>`).join('');
  });

  /* ---------- depth readout, bar ---------- */
  const PLACES = [['#top', 'Summit'], ['#sorry', 'Snowline'], ['#inside', 'Snowline'], ['#update', 'Treeline'], ['#skins', 'Basecamp'], ['#features', 'Caves'], ['#apps', 'Mineshaft'], ['#import', 'Old railway'], ['#questions', 'Deepslate'], ['#feedback', 'Signpost'], ['#download', 'Bedrock']], links = $$('.nav nav a'); let tick = 0;
  function depth() {
    tick = 0; const mid = scrollY + innerHeight / 2, end = document.documentElement.scrollHeight - innerHeight, ground = Z.marks().ground || 2000;
    const y = mid < ground ? 320 - (320 - 64) * Math.min(1, scrollY / Math.max(1, ground - innerHeight / 2)) : 64 - 128 * (mid - ground) / Math.max(1, end + innerHeight / 2 - ground);
    $('#hudY').textContent = Math.round(y); let here = PLACES[0]; for (const p of PLACES) if ($(p[0]).getBoundingClientRect().top < innerHeight / 2) here = p;
    $('#hudB').textContent = here[1]; $('#nav').classList.toggle('solid', scrollY > 40); links.forEach(a => a.getAttribute('href') === here[0] ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }
  addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(depth); }, { passive: true }); Z.ready.then(depth);
})();
