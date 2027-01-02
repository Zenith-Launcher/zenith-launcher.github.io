/* Feedback: the text goes into a new GitHub issue. This site has no server, so photos travel as one picture in the clipboard. */
(function () {
  'use strict';
  const REPO = 'zenith-launcher/zenith-launcher.github.io', MAX = 4;
  const $ = s => document.querySelector(s);
  const KINDS = [
    ['error', 'An error', 'What happened?', 'I pressed Play and after ten seconds this message came up…'],
    ['error', 'Slow or flickering', 'What do you see, and where?', 'The FPS drop when a fight starts…'],
    ['idea', 'An idea', 'What should Vampire Client do?', 'It would be good if…'],
    ['idea', 'Just feedback', 'What do you think of it?', 'I like… I don\'t like…'],
  ];
  const what = $('#what'), oops = $('#oops'), next = $('#next'), thumbs = $('#thumbs'), drop = $('#drop');
  let kind = 0; const pics = [];
  const release = (document.querySelector('footer b') || { textContent: '' }).textContent.match(/\d+(\.\d+)+/);
  // the launcher's crash window opens this page and says which versions were running
  const from = new URLSearchParams(location.search), given = (k, n) => (from.get(k) || '').replace(/[^\w .+-]/g, '').slice(0, n);
  $('#ver').value = given('v', 20) || (release ? release[0] : ''); $('#mc').value = given('mc', 60);

  const tabs = KINDS.map((k, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = k[1]; b.onclick = () => pick(i);
    $('#kind').append(b); return b;
  });
  function pick(i) {
    kind = i; tabs.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    $('#whatL').textContent = KINDS[i][2]; what.placeholder = KINDS[i][3];
  }
  pick(0);

  function wrong(text) { oops.textContent = text || ''; oops.hidden = !text; }

  /* ---------- photos ---------- */
  async function add(files) {
    wrong('');
    for (const f of files) {
      if (!f.type.startsWith('image/')) { wrong(`${f.name || 'That'} is not a picture. Drag other files into the text on GitHub.`); continue; }
      if (pics.length >= MAX) { wrong('Four photos are enough here. You can add more on GitHub.'); break; }
      try { pics.push({ map: await createImageBitmap(f), url: URL.createObjectURL(f) }); }
      catch (e) { wrong('This picture can\'t be opened. A PNG or JPG works.'); }
    }
    paint();
  }
  function paint() {
    thumbs.replaceChildren(...pics.map((p, i) => {
      const li = document.createElement('li'), b = document.createElement('button'), img = new Image(), x = document.createElement('i');
      b.type = 'button'; b.setAttribute('aria-label', `Remove photo ${i + 1}`); img.src = p.url; img.alt = ''; x.textContent = 'x'; b.append(img, x);
      b.onclick = () => { URL.revokeObjectURL(p.url); pics.splice(i, 1); paint(); };
      li.append(b); return li;
    }));
  }
  $('#pics').addEventListener('change', e => { add([...e.target.files]); e.target.value = ''; });
  for (const n of ['dragover', 'dragleave', 'drop']) $('#tell').addEventListener(n, e => {
    if (!e.dataTransfer || ![...e.dataTransfer.types].includes('Files')) return;
    e.preventDefault(); drop.classList.toggle('over', n === 'dragover'); if (n === 'drop') add([...e.dataTransfer.files]);
  });
  addEventListener('paste', e => {
    const f = [...(e.clipboardData ? e.clipboardData.files : [])]; if (!f.length) return;
    const r = $('#feedback').getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    e.preventDefault(); add(f);
  });

  /* All photos under each other in one picture, because the clipboard holds only one */
  function sheet() {
    const w = Math.min(1920, Math.max(...pics.map(p => p.map.width))), gap = 16;
    const size = pics.map(p => { const k = Math.min(1, w / p.map.width); return [Math.round(p.map.width * k), Math.round(p.map.height * k)]; });
    const c = document.createElement('canvas'); c.width = w; c.height = size.reduce((h, s) => h + s[1], 0) + gap * (pics.length - 1);
    const g = c.getContext('2d'); let y = 0; g.fillStyle = '#2b2e31'; g.fillRect(0, 0, c.width, c.height);
    pics.forEach((p, i) => { g.drawImage(p.map, 0, y, size[i][0], size[i][1]); y += size[i][1] + gap; });
    return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('no picture')), 'image/png'));
  }

  function address() {
    const text = what.value.trim(), first = text.split('\n')[0], title = `[${KINDS[kind][1]}] ${first.length > 70 ? first.slice(0, 69) + '…' : first}`;
    const body = [text, '', '---', `Minecraft: ${$('#mc').value.trim() || 'not given'}`, `Vampire Client: ${$('#ver').value.trim() || 'not given'}`, '',
      ...(pics.length ? ['Photos (click below this line and press Ctrl+V):', '', ''] : [])].join('\n');
    return `https://github.com/${REPO}/issues/new?${new URLSearchParams({ template: KINDS[kind][0] + '.md', title, body })}`;
  }

  $('#tell').addEventListener('submit', async e => {
    e.preventDefault(); wrong(''); next.hidden = true;
    if (what.value.trim().length < 10) { wrong('Write one sentence about it first.'); what.focus(); return; }
    const url = address(); let copied = false;
    if (pics.length) try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': sheet() })]); copied = true; } catch (err) { /* not allowed here */ }
    const tab = open(url, '_blank'); if (tab) tab.opener = null;
    const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = tab ? 'Open it again' : 'Open GitHub';
    next.replaceChildren(!pics.length ? 'Your text is waiting on GitHub. Press the green button there to send it. '
      : copied ? 'Your photos are copied. Click into the text on GitHub, press Ctrl V, then the green button. '
      : 'Your browser didn\'t let us copy the photos. Drag them into the text on GitHub, then press the green button. ', a);
    next.hidden = false;
  });

  /* ---------- what players told us: only reports we marked for this page ---------- */
  fetch(`https://api.github.com/repos/${REPO}/issues?labels=on-website&state=all&per_page=9&sort=updated`).then(r => r.ok ? r.json() : Promise.reject()).catch(() => window.ZBackend().then(j => j.reports)).then(list => {
    list = list.filter(i => !i.pull_request); if (!list.length) return;
    $('#known ul').replaceChildren(...list.map(i => {
      const li = document.createElement('li'), s = document.createElement('span'), a = document.createElement('a'), p = document.createElement('p');
      s.className = 'state' + (i.state === 'closed' ? ' fixed' : ''); s.textContent = i.state === 'closed' ? 'Done' : 'We are on it';
      a.href = i.html_url; a.textContent = i.title.replace(/^\[[^\]]*\]\s*/, '');
      const text = (i.body || '').split('\n---')[0].replace(/<[^>]*>|!\[[^\]]*\]\([^)]*\)/g, '').trim(); p.textContent = text.length > 180 ? text.slice(0, 179) + '…' : text;
      const pic = (i.body || '').match(/https:\/\/github\.com\/user-attachments\/assets\/[0-9a-f-]{36}/);
      li.append(s, a, p); if (pic) { const img = new Image(); img.loading = 'lazy'; img.alt = 'Photo from this report'; img.onerror = () => img.remove(); img.src = pic[0]; li.append(img); }
      return li;
    }));
    $('#known').hidden = false;
  }).catch(() => {});
})();
