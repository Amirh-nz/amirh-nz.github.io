/* Site editor: password gate, content forms, image upload, publishing.
   Edits are kept as a local draft; publishing writes content/content.js (and any new images) to your site. */
(() => {
  const P = window.Portfolio, $ = s => document.querySelector(s);
  const AUTH_KEY = 'portfolio.auth', SESSION = 'portfolio.unlocked';
  const enc = new TextEncoder();
  const b64e = u => btoa(String.fromCharCode(...u)), b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const el = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); for (const k in attrs) k in n && k !== 'dir' ? n[k] = attrs[k] : n.setAttribute(k, attrs[k]); n.append(...kids); return n; };
  const cyrb53 = (str, seed = 0) => { let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed; for (let i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16); };

  /* ---------- password ---------- */
  const getAuth = () => { try { const a = JSON.parse(localStorage.getItem(AUTH_KEY)); if (a) return a; } catch (e) {} return window.ADMIN_AUTH || null; };
  async function derive(pw, salt, iter) {
    const km = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
    return b64e(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: b64d(salt), iterations: iter }, km, 256)));
  }
  async function makeAuth(pw) { const salt = b64e(crypto.getRandomValues(new Uint8Array(16))), iter = 210000; return { salt, iter, hash: await derive(pw, salt, iter) }; }

  function gate() {
    $('#tabs').hidden = true; $('#lock').hidden = true;
    const app = $('#app'); app.innerHTML = '';
    if (!window.crypto || !crypto.subtle) { app.append(el('p', { className: 'note' }, 'The editor needs a secure page. Open it over https:// (or http://localhost).')); return; }
    const auth = getAuth(), msg = el('p', { className: 'msg err', role: 'alert' });
    const pw = el('input', { type: 'password', autocomplete: auth ? 'current-password' : 'new-password' });
    const pw2 = el('input', { type: 'password', autocomplete: 'new-password' });
    const go = async () => {
      msg.textContent = '';
      try {
        if (auth) { if (await derive(pw.value, auth.salt, auth.iter) !== auth.hash) { msg.textContent = 'Wrong password.'; return; } }
        else {
          if (pw.value.length < 8) { msg.textContent = 'Use at least 8 characters.'; return; }
          if (pw.value !== pw2.value) { msg.textContent = 'The two passwords do not match.'; return; }
          localStorage.setItem(AUTH_KEY, JSON.stringify(await makeAuth(pw.value)));
        }
        sessionStorage.setItem(SESSION, '1'); start();
      } catch (e) { msg.textContent = 'Could not check the password in this browser.'; }
    };
    [pw, pw2].forEach(i => i.onkeydown = e => { if (e.key === 'Enter') go(); });
    app.append(el('div', { className: 'gate' },
      el('h2', {}, auth ? 'Unlock the editor' : 'Create an editor password'),
      ...(auth ? [] : [el('p', { className: 'note' }, 'First visit. Choose a password. It is saved on this browser now; publish from the Publish tab to protect the live editor too.')]),
      el('label', { className: 'f' }, el('span', {}, 'Password'), pw),
      ...(auth ? [] : [el('label', { className: 'f' }, el('span', {}, 'Repeat password'), pw2)]),
      el('div', { className: 'row' }, el('button', { className: 'btn', type: 'button', onclick: go }, auth ? 'Unlock' : 'Create password')), msg));
    pw.focus();
  }

  /* ---------- data ---------- */
  const data = JSON.parse(JSON.stringify(P.content));
  Object.assign(data, { site: data.site || {}, pages: data.pages || {}, about: data.about || {}, projects: data.projects || [], publications: data.publications || [] });
  data.site.socials = data.site.socials || []; data.site.tags = data.site.tags || [];
  for (const k of ['projects', 'publications', 'about']) data.pages[k] = data.pages[k] || { lede: '' };
  Object.assign(data.about, { paragraphs: data.about.paragraphs || [], interests: data.about.interests || [], timeline: data.about.timeline || [], gallery: data.about.gallery || [] });

  let tab = 'general', timer;
  const status = m => { $('#st').textContent = m; clearTimeout(timer); timer = setTimeout(() => $('#st').textContent = '', 2500); };
  const save = () => { try { localStorage.setItem(P.KEY, JSON.stringify(data)); status('Draft saved'); } catch (e) { status('Browser storage is full. Publish, or use smaller images.'); } };

  /* ---------- form helpers ---------- */
  function field(obj, key, label, o = {}) {
    const inp = el(o.area ? 'textarea' : 'input', { dir: 'auto', rows: o.rows || 3 });
    inp.value = o.kind === 'list' ? (obj[key] || []).join(', ') : o.kind === 'paras' ? (obj[key] || []).join('\n\n') : (obj[key] ?? '');
    inp.oninput = () => {
      const v = inp.value;
      obj[key] = o.kind === 'list' ? v.split(',').map(s => s.trim()).filter(Boolean) : o.kind === 'paras' ? v.split(/\n{2,}/).map(s => s.trim()).filter(Boolean) : v;
      save();
    };
    return el('label', { className: 'f' }, el('span', {}, label), inp, ...(o.hint ? [el('small', {}, o.hint)] : []));
  }

  async function toDataURL(file, max = 1400) {
    const bmp = await createImageBitmap(file), s = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = el('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.84);
  }
  function imageField(obj, key, label, hint) {
    const box = el('div', { className: 'img-f' }), file = el('input', { type: 'file', accept: 'image/*' });
    const draw = () => {
      box.innerHTML = ''; const v = obj[key];
      box.append(el('span', {}, label));
      if (v) box.append(el('img', { src: v, alt: '' }));
      const up = el('button', { className: 'mini', type: 'button', onclick: () => file.click() }, v ? 'Replace image' : 'Upload image');
      const rm = el('button', { className: 'mini del', type: 'button', onclick: () => { obj[key] = ''; save(); draw(); } }, 'Remove');
      const url = el('input', { type: 'text', dir: 'ltr', placeholder: 'or paste an image link / path', value: v && !v.startsWith('data:') ? v : '' });
      url.oninput = () => { obj[key] = url.value.trim(); save(); };
      box.append(el('div', { className: 'row' }, up, ...(v ? [rm] : [])), el('div', { className: 'f' }, url), ...(hint ? [el('small', { className: 'hint' }, hint)] : []), file);
    };
    file.onchange = async () => {
      if (!file.files[0]) return;
      try { obj[key] = await toDataURL(file.files[0]); save(); draw(); } catch (e) { status('That file could not be read as an image.'); }
    };
    draw(); return box;
  }

  function listEditor(arr, titleOf, fieldsOf, blank, addLabel) {
    const box = el('div'); let open = -1;
    const draw = () => {
      box.innerHTML = '';
      arr.forEach((it, i) => {
        const d = el('details', { className: 'card' }); d.open = i === open;
        d.ontoggle = () => { if (d.open) open = i; };
        const move = n => { if (n < 0 || n >= arr.length) return; [arr[i], arr[n]] = [arr[n], arr[i]]; open = n; save(); draw(); };
        const btn = (t, f, c = '') => el('button', { className: 'mini ' + c, type: 'button', onclick: e => { e.preventDefault(); f(); } }, t);
        d.append(el('summary', {}, el('b', { dir: 'auto' }, titleOf(it) || '(untitled)'), btn('Up', () => move(i - 1)), btn('Down', () => move(i + 1)),
          btn('Delete', () => { if (confirm('Delete this item?')) { arr.splice(i, 1); open = -1; save(); draw(); } }, 'del')), el('div', { className: 'body' }, ...fieldsOf(it)));
        box.append(d);
      });
      box.append(el('button', { className: 'btn alt', type: 'button', onclick: () => { arr.push(blank()); open = arr.length - 1; save(); draw(); } }, addLabel));
    };
    draw(); return box;
  }

  /* ---------- publishing ---------- */
  function prepare() {          /* swaps uploaded images (data URLs) for files under assets/img/ */
    const content = JSON.parse(JSON.stringify(data)), files = {};
    const walk = o => { for (const k in o) { const v = o[k]; if (typeof v === 'string' && v.startsWith('data:image/')) { const p = 'assets/img/' + cyrb53(v) + '.jpg'; files[p] = v.split(',')[1]; o[k] = p; } else if (v && typeof v === 'object') walk(v); } };
    walk(content);
    return { text: `window.SITE_CONTENT = ${JSON.stringify(content, null, 2)};\n`, files };
  }
  const authText = () => `window.ADMIN_AUTH = ${JSON.stringify(getAuth())};\n`;
  const dl = (name, body, type) => { const a = el('a', { href: URL.createObjectURL(body instanceof Blob ? body : new Blob([body], { type })), download: name }); a.click(); };

  /* ---------- views ---------- */
  const views = {
    general: () => [
      el('h2', {}, 'Home page'),
      imageField(data.site, 'photo', 'Profile photo', 'Shown small and round on the home page. A square-ish photo with your face near the top works best.'),
      field(data.site, 'name', 'Name'), field(data.site, 'role', 'Title or field'),
      field(data.site, 'status', 'Status line (optional)', { hint: 'Short and current, for example: Now: researcher at (institution). Leave empty to hide it.' }),
      field(data.site, 'intro', 'Short introduction', { area: true }),
      field(data.site, 'tags', 'Specialty tags', { kind: 'list', hint: 'Separate with commas. Shown under the introduction.' }),
      el('h2', {}, 'Contact details'),
      field(data.site, 'email', 'Email'), field(data.site, 'phone', 'Phone (optional)'), field(data.site, 'location', 'Location'),
      el('p', { className: 'hint' }, 'These appear on the About page and in the footer.'),
      el('h2', {}, 'Social and profile links'),
      listEditor(data.site.socials, s => s.label, s => [field(s, 'label', 'Label'), field(s, 'url', 'Link')], () => ({ label: '', url: 'https://' }), 'Add link'),
      el('h2', {}, 'Text under page titles'),
      field(data.pages.projects, 'lede', 'Projects page'), field(data.pages.publications, 'lede', 'Publications page'), field(data.pages.about, 'lede', 'About me page')
    ],
    about: () => [
      el('h2', {}, 'Photo'),
      imageField(data.about, 'photo', 'Your portrait', 'Shown at the top of the About page. A portrait or square photo works best.'),
      el('h2', {}, 'About text'),
      field(data.about, 'paragraphs', 'Paragraphs', { area: true, rows: 10, kind: 'paras', hint: 'Separate paragraphs with a blank line.' }),
      field(data.about, 'interests', 'Interests', { kind: 'list', hint: 'Separate with commas.' }),
      el('h2', {}, 'Path (education and work)'),
      listEditor(data.about.timeline, t => t.title, t => [field(t, 'title', 'Title'), field(t, 'place', 'Place'), field(t, 'period', 'Period')], () => ({ title: '', place: '', period: '' }), 'Add item'),
      el('h2', {}, 'Photo gallery'),
      listEditor(data.about.gallery, g => g.caption || 'Photo', g => [imageField(g, 'src', 'Image'), field(g, 'caption', 'Caption')], () => ({ src: '', caption: '' }), 'Add photo')
    ],
    projects: () => [
      el('h2', {}, 'Projects'),
      listEditor(data.projects, p => p.title, p => [
        field(p, 'title', 'Title'), field(p, 'summary', 'Summary (one sentence)'),
        field(p, 'description', 'Description', { area: true, rows: 6 }),
        imageField(p, 'image', 'Cover image (optional)'),
        field(p, 'year', 'Year'), field(p, 'status', 'Status', { hint: 'For example: Live demo, In progress' }),
        field(p, 'tags', 'Tags', { kind: 'list', hint: 'Separate with commas.' }),
        field(p, 'link', 'Project link', { hint: 'For a project inside this site use a relative path, e.g. apps/flood-simulator/index.html' }),
        field(p, 'linkLabel', 'Button text'),
        field(p, 'id', 'Short ID', { hint: 'Letters, numbers and dashes only. Used for direct links to the project.' })
      ], () => ({ id: 'project-' + Date.now().toString(36), title: '', year: String(new Date().getFullYear()), status: '', summary: '', description: '', image: '', tags: [], link: '', linkLabel: 'Open project' }), 'Add project')
    ],
    publications: () => [
      el('h2', {}, 'Publications'),
      listEditor(data.publications, p => p.title, p => [
        field(p, 'title', 'Title', { area: true, rows: 2 }), field(p, 'authors', 'Authors'), field(p, 'venue', 'Journal or conference'),
        field(p, 'year', 'Year'), field(p, 'type', 'Type', { hint: 'For example: Journal article' }), field(p, 'link', 'Link (DOI or article page)')
      ], () => ({ title: '', authors: '', venue: '', year: String(new Date().getFullYear()), type: 'Journal article', link: '' }), 'Add publication')
    ],
    publish: () => {
      const msg = el('p', { className: 'msg', role: 'status' }), say = (m, err) => { msg.className = 'msg' + (err ? ' err' : ''); msg.textContent = m; };
      const gh = Object.assign({ owner: '', repo: '', branch: 'main', path: 'content/content.js' }, JSON.parse(localStorage.getItem('portfolio.gh') || '{}'));
      const t = el('input', { type: 'password', dir: 'ltr', autocomplete: 'off' }); t.value = localStorage.getItem('portfolio.gh.token') || '';
      const rem = el('input', { type: 'checkbox' }); rem.checked = !!t.value;
      const ghField = (k, l) => { const f = field(gh, k, l), i = f.querySelector('input'); i.dir = 'ltr'; i.oninput = () => { gh[k] = i.value.trim(); localStorage.setItem('portfolio.gh', JSON.stringify(gh)); }; return f; };

      async function publish() {
        say('Publishing…');
        try {
          if (!gh.owner || !gh.repo || !t.value) throw new Error('Enter your GitHub user name, repository and token.');
          if (rem.checked) localStorage.setItem('portfolio.gh.token', t.value); else localStorage.removeItem('portfolio.gh.token');
          const base = `https://api.github.com/repos/${encodeURIComponent(gh.owner)}/${encodeURIComponent(gh.repo)}/contents/`;
          const h = { Authorization: 'Bearer ' + t.value, Accept: 'application/vnd.github+json' };
          const put = async (path, b64, skip) => {
            const api = base + path.split('/').map(encodeURIComponent).join('/'), cur = await fetch(`${api}?ref=${encodeURIComponent(gh.branch)}`, { headers: h });
            let sha; if (cur.ok) { if (skip) return; sha = (await cur.json()).sha; } else if (cur.status !== 404) throw new Error(`GitHub refused access (${cur.status}). Check the token and repository name.`);
            const r = await fetch(api, { method: 'PUT', headers: h, body: JSON.stringify({ message: 'Update site content', content: b64, branch: gh.branch, sha }) });
            if (!r.ok) throw new Error(`Publishing failed for ${path} (${r.status}).`);
          };
          const { text, files } = prepare(), dir = gh.path.includes('/') ? gh.path.replace(/\/[^/]*$/, '/') : '';
          for (const p in files) await put(p, files[p], true);
          if (getAuth()) await put(dir + 'admin-auth.js', btoa(authText()), false);
          await put(gh.path, btoa(unescape(encodeURIComponent(text))), false);
          say('Published. It can take a minute or two to appear on the live site.');
        } catch (e) { say(e.message, true); }
      }

      function download() {
        const { text, files } = prepare(); dl('content.js', text, 'text/javascript');
        if (getAuth()) setTimeout(() => dl('admin-auth.js', authText(), 'text/javascript'), 300);
        Object.keys(files).forEach((p, i) => setTimeout(() => dl(p.split('/').pop(), new Blob([b64d(files[p])], { type: 'image/jpeg' })), 600 + i * 300));
        say('Downloaded. Put content.js and admin-auth.js in the content folder, and the images in assets/img/.');
      }

      const np = el('input', { type: 'password', autocomplete: 'new-password' });
      const file = el('input', { type: 'file', accept: '.js,.json', onchange: async e => {
        try { const s = await e.target.files[0].text(), j = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)); if (!j.site) throw 0; localStorage.setItem(P.KEY, JSON.stringify(j)); location.reload(); }
        catch (x) { say('That is not a valid content.js file.', true); }
      } });
      return [
        el('h2', {}, 'Publish your changes'),
        el('p', { className: 'note' }, 'Your edits are saved as a draft in this browser and previewed on the site here. Visitors see them only after you publish with one of the two options below.'),
        el('h2', {}, 'Option 1: download the files'),
        el('p', {}, 'Downloads content.js, any new images, and the password file. Upload them to your hosting, replacing the old ones.'),
        el('div', { className: 'row' }, el('button', { className: 'btn', type: 'button', onclick: download }, 'Download files')),
        el('h2', {}, 'Option 2: publish to GitHub'),
        el('p', { className: 'note' }, 'For sites hosted on GitHub Pages, or on Netlify/Vercel connected to GitHub. Create a fine-grained token limited to this one repository with Contents: Read and write.'),
        ghField('owner', 'GitHub user name'), ghField('repo', 'Repository'), ghField('branch', 'Branch'), ghField('path', 'Content file path'),
        el('label', { className: 'f' }, el('span', {}, 'Token'), t),
        el('label', { className: 'chk' }, rem, 'Remember the token in this browser'),
        el('div', { className: 'row' }, el('button', { className: 'btn', type: 'button', onclick: publish }, 'Publish to GitHub')), msg,
        el('h2', {}, 'Password'),
        el('p', { className: 'note' }, 'The password stops other people from using the editor. It runs in the browser, so the real lock on your site is the GitHub token: without it, nobody can publish. If you forget the password, delete content/admin-auth.js from your site and open the editor to create a new one.'),
        el('label', { className: 'f' }, el('span', {}, 'New password'), np),
        el('div', { className: 'row' }, el('button', { className: 'btn alt', type: 'button', onclick: async () => {
          if (np.value.length < 8) return say('Use at least 8 characters.', true);
          localStorage.setItem(AUTH_KEY, JSON.stringify(await makeAuth(np.value))); np.value = ''; say('Password changed. Publish to apply it to the live editor.');
        } }, 'Change password')),
        el('h2', {}, 'Other tools'),
        el('div', { className: 'row' }, el('button', { className: 'btn alt', type: 'button', onclick: () => { if (confirm('Discard your draft and go back to the published version?')) { localStorage.removeItem(P.KEY); location.reload(); } } }, 'Discard draft')),
        el('label', { className: 'f' }, el('span', {}, 'Load a content.js file'), file)
      ];
    }
  };

  const names = { general: 'General', about: 'About me', projects: 'Projects', publications: 'Publications', publish: 'Publish' };
  function render() {
    const tabs = $('#tabs'); tabs.innerHTML = '';
    for (const k in names) tabs.append(el('button', { type: 'button', role: 'tab', 'aria-selected': k === tab, onclick: () => { tab = k; render(); scrollTo(0, 0); } }, names[k]));
    const app = $('#app'); app.innerHTML = ''; app.append(...views[tab]());
  }
  function start() { $('#tabs').hidden = false; $('#lock').hidden = false; render(); }
  $('#lock').onclick = () => { sessionStorage.removeItem(SESSION); gate(); };
  sessionStorage.getItem(SESSION) && getAuth() ? start() : gate();
})();
