/* Admin panel: edits the site content without code. Changes are kept as a local draft; publishing writes content/content.js. */
(() => {
  const P = window.Portfolio, $ = s => document.querySelector(s);
  const data = JSON.parse(JSON.stringify(P.content));
  Object.assign(data, { site: data.site || {}, pages: data.pages || {}, about: data.about || {}, projects: data.projects || [], publications: data.publications || [] });
  data.site.socials = data.site.socials || [];
  for (const k of ['projects', 'publications', 'about']) data.pages[k] = data.pages[k] || { lede: '' };
  Object.assign(data.about, { paragraphs: data.about.paragraphs || [], interests: data.about.interests || [], timeline: data.about.timeline || [] });

  let tab = 'general', timer;
  const status = (m) => { $('#st').textContent = m; clearTimeout(timer); timer = setTimeout(() => $('#st').textContent = '', 2500); };
  const save = () => { try { localStorage.setItem(P.KEY, JSON.stringify(data)); status('پیش‌نویس ذخیره شد'); } catch (e) { status('ذخیره‌سازی در مرورگر ممکن نیست'); } };
  const el = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); for (const k in attrs) k in n && k !== 'dir' ? n[k] = attrs[k] : n.setAttribute(k, attrs[k]); n.append(...kids); return n; };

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

  function listEditor(arr, titleOf, fieldsOf, blank, addLabel) {
    const box = el('div'); let open = -1;
    const draw = () => {
      box.innerHTML = '';
      arr.forEach((it, i) => {
        const d = el('details', { className: 'card' }); d.open = i === open;
        d.ontoggle = () => { if (d.open) open = i; };
        const move = (n) => { if (n < 0 || n >= arr.length) return; [arr[i], arr[n]] = [arr[n], arr[i]]; open = n; save(); draw(); };
        const up = el('button', { className: 'mini', type: 'button', title: 'بالا', onclick: e => { e.preventDefault(); move(i - 1); } }, '↑');
        const dn = el('button', { className: 'mini', type: 'button', title: 'پایین', onclick: e => { e.preventDefault(); move(i + 1); } }, '↓');
        const rm = el('button', { className: 'mini del', type: 'button', onclick: e => { e.preventDefault(); if (confirm('این مورد حذف شود؟')) { arr.splice(i, 1); open = -1; save(); draw(); } } }, 'حذف');
        d.append(el('summary', {}, el('b', { dir: 'auto' }, titleOf(it) || '(بدون عنوان)'), up, dn, rm), el('div', { className: 'body' }, ...fieldsOf(it)));
        box.append(d);
      });
      box.append(el('button', { className: 'btn alt', type: 'button', onclick: () => { arr.push(blank()); open = arr.length - 1; save(); draw(); } }, addLabel));
    };
    draw(); return box;
  }

  const views = {
    general: () => [
      el('h2', {}, 'مشخصات اصلی (صفحه اول)'),
      field(data.site, 'name', 'نام'), field(data.site, 'role', 'عنوان یا تخصص'),
      field(data.site, 'intro', 'معرفی کوتاه', { area: true }),
      field(data.site, 'email', 'ایمیل'), field(data.site, 'location', 'محل زندگی'),
      el('h2', {}, 'لینک‌های شبکه‌های اجتماعی'),
      listEditor(data.site.socials, s => s.label, s => [field(s, 'label', 'عنوان'), field(s, 'url', 'آدرس لینک')], () => ({ label: '', url: 'https://' }), 'افزودن لینک'),
      el('h2', {}, 'متن زیر عنوان صفحه‌ها'),
      field(data.pages.projects, 'lede', 'صفحه Projects'), field(data.pages.publications, 'lede', 'صفحه Publications'), field(data.pages.about, 'lede', 'صفحه About me')
    ],
    about: () => [
      el('h2', {}, 'متن درباره من'),
      field(data.about, 'paragraphs', 'پاراگراف‌ها', { area: true, rows: 10, kind: 'paras', hint: 'هر پاراگراف را با یک خط خالی جدا کنید.' }),
      field(data.about, 'interests', 'علاقه‌مندی‌ها', { kind: 'list', hint: 'با کاما جدا کنید.' }),
      el('h2', {}, 'مسیر تحصیلی و شغلی'),
      listEditor(data.about.timeline, t => t.title, t => [field(t, 'title', 'عنوان'), field(t, 'place', 'محل'), field(t, 'period', 'بازه زمانی')], () => ({ title: '', place: '', period: '' }), 'افزودن مورد')
    ],
    projects: () => [
      el('h2', {}, 'پروژه‌ها'),
      listEditor(data.projects, p => p.title, p => [
        field(p, 'title', 'عنوان'), field(p, 'summary', 'خلاصه (یک جمله)'),
        field(p, 'description', 'توضیحات (Description)', { area: true, rows: 6 }),
        field(p, 'year', 'سال'), field(p, 'status', 'وضعیت', { hint: 'مثلاً Live demo یا In progress' }),
        field(p, 'tags', 'برچسب‌ها', { kind: 'list', hint: 'با کاما جدا کنید.' }),
        field(p, 'link', 'لینک پروژه', { hint: 'برای پروژه داخلی سایت: apps/flood-simulator/index.html' }),
        field(p, 'linkLabel', 'متن دکمه لینک'),
        field(p, 'id', 'شناسه', { hint: 'فقط حروف انگلیسی و خط تیره؛ برای لینک مستقیم به پروژه.' })
      ], () => ({ id: 'project-' + Date.now().toString(36), title: '', year: String(new Date().getFullYear()), status: '', summary: '', description: '', tags: [], link: '', linkLabel: 'Open project' }), 'افزودن پروژه')
    ],
    publications: () => [
      el('h2', {}, 'مقالات و انتشارات'),
      listEditor(data.publications, p => p.title, p => [
        field(p, 'title', 'عنوان', { area: true, rows: 2 }), field(p, 'authors', 'نویسندگان'), field(p, 'venue', 'مجله یا کنفرانس'),
        field(p, 'year', 'سال'), field(p, 'type', 'نوع', { hint: 'مثلاً Journal article' }), field(p, 'link', 'لینک (DOI یا صفحه مقاله)')
      ], () => ({ title: '', authors: '', venue: '', year: String(new Date().getFullYear()), type: 'Journal article', link: '' }), 'افزودن مقاله')
    ],
    publish: () => {
      const out = () => `window.SITE_CONTENT = ${JSON.stringify(data, null, 2)};\n`;
      const gh = Object.assign({ owner: '', repo: '', branch: 'main', path: 'content/content.js' }, JSON.parse(localStorage.getItem('portfolio.gh') || '{}'));
      const msg = el('p', { className: 'msg', role: 'status' });
      const t = el('input', { type: 'password', dir: 'ltr', autocomplete: 'off' }); t.value = localStorage.getItem('portfolio.gh.token') || '';
      const rem = el('input', { type: 'checkbox' }); rem.checked = !!t.value;
      const ghField = (k, l) => { const f = field(gh, k, l); f.querySelector('input').oninput = e => { gh[k] = e.target.value.trim(); localStorage.setItem('portfolio.gh', JSON.stringify(gh)); }; f.querySelector('input').dir = 'ltr'; return f; };

      async function publish() {
        msg.className = 'msg'; msg.textContent = 'در حال انتشار…';
        try {
          if (!gh.owner || !gh.repo || !t.value) throw new Error('نام کاربری، نام مخزن و توکن را وارد کنید.');
          if (rem.checked) localStorage.setItem('portfolio.gh.token', t.value); else localStorage.removeItem('portfolio.gh.token');
          const api = `https://api.github.com/repos/${encodeURIComponent(gh.owner)}/${encodeURIComponent(gh.repo)}/contents/${gh.path.split('/').map(encodeURIComponent).join('/')}`;
          const h = { Authorization: 'Bearer ' + t.value, Accept: 'application/vnd.github+json' };
          const cur = await fetch(`${api}?ref=${encodeURIComponent(gh.branch)}`, { headers: h });
          const sha = cur.ok ? (await cur.json()).sha : undefined;
          if (!cur.ok && cur.status !== 404) throw new Error('دسترسی به مخزن ممکن نیست (کد ' + cur.status + '). توکن و نام مخزن را بررسی کنید.');
          const put = await fetch(api, { method: 'PUT', headers: h, body: JSON.stringify({ message: 'Update site content', content: btoa(unescape(encodeURIComponent(out()))), branch: gh.branch, sha }) });
          if (!put.ok) throw new Error('انتشار انجام نشد (کد ' + put.status + ').');
          msg.textContent = 'منتشر شد. تا چند دقیقه دیگر روی سایت دیده می‌شود.';
        } catch (e) { msg.className = 'msg err'; msg.textContent = e.message; }
      }

      const file = el('input', { type: 'file', accept: '.js,.json', onchange: async e => {
        try { const s = await e.target.files[0].text(); const j = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)); if (!j.site) throw 0; localStorage.setItem(P.KEY, JSON.stringify(j)); location.reload(); }
        catch (x) { msg.className = 'msg err'; msg.textContent = 'این فایل یک content.js معتبر نیست.'; }
      } });
      return [
        el('h2', {}, 'انتشار تغییرات'),
        el('p', { className: 'note' }, 'تغییرات شما فقط در همین مرورگر ذخیره می‌شود و همین‌جا روی سایت پیش‌نمایش داده می‌شود. بازدیدکنندگان وقتی تغییرات را می‌بینند که یکی از دو راه زیر را انجام دهید.'),
        el('h2', {}, 'راه اول: دانلود و جایگزینی فایل'),
        el('p', {}, 'فایل content.js را دانلود کنید و در پوشه content سایتتان (روی هاست) جایگزین فایل قبلی کنید.'),
        el('div', { className: 'row' }, el('button', { className: 'btn', type: 'button', onclick: () => { const a = el('a', { href: URL.createObjectURL(new Blob([out()], { type: 'text/javascript' })), download: 'content.js' }); a.click(); } }, 'دانلود content.js')),
        el('h2', {}, 'راه دوم: انتشار مستقیم در GitHub'),
        el('p', { className: 'note' }, 'اگر سایت روی GitHub Pages یا Netlify/Vercel متصل به GitHub است: یک توکن Fine-grained با دسترسی Contents: Read and write فقط برای همین مخزن بسازید.'),
        ghField('owner', 'نام کاربری GitHub'), ghField('repo', 'نام مخزن'), ghField('branch', 'شاخه'), ghField('path', 'مسیر فایل'),
        el('label', { className: 'f' }, el('span', {}, 'توکن'), t),
        el('label', { className: 'chk' }, rem, 'توکن در این مرورگر به خاطر سپرده شود'),
        el('div', { className: 'row' }, el('button', { className: 'btn', type: 'button', onclick: publish }, 'انتشار در GitHub')),
        msg,
        el('h2', {}, 'ابزارهای دیگر'),
        el('div', { className: 'row' },
          el('button', { className: 'btn alt', type: 'button', onclick: () => { if (confirm('پیش‌نویس پاک شود و نسخه منتشرشده برگردد؟')) { localStorage.removeItem(P.KEY); location.reload(); } } }, 'دورانداختن پیش‌نویس')),
        el('label', { className: 'f' }, el('span', {}, 'بارگذاری فایل content.js'), file)
      ];
    }
  };

  const names = { general: 'عمومی', about: 'درباره من', projects: 'پروژه‌ها', publications: 'مقالات', publish: 'انتشار' };
  function render() {
    const tabs = $('#tabs'); tabs.innerHTML = '';
    for (const k in names) tabs.append(el('button', { type: 'button', role: 'tab', onclick: () => { tab = k; render(); scrollTo(0, 0); } }, names[k]));
    [...tabs.children].forEach((b, i) => b.setAttribute('aria-selected', Object.keys(names)[i] === tab));
    const app = $('#app'); app.innerHTML = ''; app.append(...views[tab]());
  }
  render();
})();
