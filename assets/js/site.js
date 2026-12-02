/* Shared runtime: loads content (published file or local draft), renders nav, footer and each page. */
(() => {
  const KEY = 'portfolio.draft.v1';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => { u = String(u || '').trim(); return /^(https?:|mailto:|tel:|data:image\/(jpeg|png|webp|gif);base64,)/i.test(u) || !/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : '#'; };
  const ext = u => /^https?:/i.test(u) ? ' target="_blank" rel="noopener"' : '';
  const $ = s => document.querySelector(s);

  let draft = false, C = window.SITE_CONTENT;
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.site) { C = d; draft = true; } } catch (e) {}
  window.Portfolio = { KEY, esc, safeUrl, content: C, defaults: window.SITE_CONTENT };

  const page = document.body.dataset.page;
  const links = [['projects.html', 'Projects', 'projects'], ['publications.html', 'Publications', 'publications'], ['about.html', 'About me', 'about']];

  function chrome() {
    const nav = $('#nav');
    nav.innerHTML = `<a class="brand" href="index.html"${page === 'home' ? ' aria-current="page"' : ''}>${page === 'home' ? 'Home' : esc(C.site.name)}</a>
      <button class="menu-btn" aria-expanded="false" aria-controls="menu">Menu</button>
      <ul id="menu">${links.map(l => `<li><a href="${l[0]}"${page === l[2] ? ' aria-current="page"' : ''}>${l[1]}</a></li>`).join('')}</ul>`;
    const btn = nav.querySelector('.menu-btn'), ul = nav.querySelector('ul');
    btn.onclick = () => { const o = ul.classList.toggle('open'); nav.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); };
    const f = $('#foot');
    if (f) f.innerHTML = `<span>${esc(C.site.name)}, ${new Date().getFullYear()}</span>
      <nav>${C.site.email ? `<a href="mailto:${esc(C.site.email)}">${esc(C.site.email)}</a>` : ''}${(C.site.socials || []).map(s => `<a href="${esc(safeUrl(s.url))}"${ext(s.url)}>${esc(s.label)}</a>`).join('')}</nav>`;
    if (draft) { const d = document.createElement('div'); d.className = 'draft'; d.innerHTML = 'Previewing your local draft<a href="admin.html">Open editor</a>'; document.body.appendChild(d); }
    document.title = (page === 'home' ? C.site.name : links.find(l => l[2] === page)[1] + ' · ' + C.site.name);
  }

  const R = {
    home() {
      $('#h-name').textContent = C.site.name; $('#h-role').textContent = C.site.role; $('#h-intro').textContent = C.site.intro;
      const st = $('#h-status'); st.textContent = C.site.status || ''; st.hidden = !C.site.status;
      const K = C.site, ln = (u, t) => `<a href="${esc(safeUrl(u))}"${ext(u)}>${esc(t)}</a>`;
      $('#h-contact').innerHTML = [K.email && ln('mailto:' + K.email, K.email), ...(K.socials || []).map(x => ln(x.url, x.label))].filter(Boolean).join('');
      $('#h-tags').innerHTML = (C.site.tags || []).map(t => `<li>${esc(t)}</li>`).join('');
      document.title = C.site.name + ', ' + C.site.role;
    },
    projects() {
      $('#lede').textContent = C.pages.projects.lede;
      const L = $('#list');
      L.innerHTML = C.projects.length ? C.projects.map(p => `<article class="item" id="${esc(p.id)}">
        <div class="meta"><b>${esc(p.year)}</b><span>${esc(p.status)}</span></div>
        <div>${p.image ? `<img class="p-img" src="${esc(safeUrl(p.image))}" alt="${esc(p.title)}" loading="lazy" onerror="this.remove()">` : ''}<h2>${esc(p.title)}</h2><p class="sum">${esc(p.summary)}</p><p>${esc(p.description)}</p>
        ${p.tags && p.tags.length ? `<ul class="tags">${p.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</div>
        ${p.link ? `<a class="go" href="${esc(safeUrl(p.link))}"${ext(p.link)}>${esc(p.linkLabel || 'Open project')}</a>` : ''}</article>`).join('')
        : '<p class="empty">No projects yet. Add one from the editor.</p>';
    },
    publications() {
      $('#lede').textContent = C.pages.publications.lede;
      const L = $('#list'), by = {};
      C.publications.forEach(p => (by[p.year || 'Other'] = by[p.year || 'Other'] || []).push(p));
      const years = Object.keys(by).sort((a, b) => b.localeCompare(a));
      L.innerHTML = years.length ? years.map(y => `<h2 class="year">${esc(y)}</h2>` + by[y].map(p => `<div class="pub">
        <h3>${p.link ? `<a href="${esc(safeUrl(p.link))}"${ext(p.link)}>${esc(p.title)}</a>` : esc(p.title)}</h3>
        <p>${esc(p.authors)}</p><p>${esc(p.venue)}${p.type ? ', ' + esc(p.type) : ''}</p></div>`).join('')).join('')
        : '<p class="empty">No publications yet. Add one from the editor.</p>';
    },
    about() {
      $('#lede').textContent = C.pages.about.lede;
      const a = C.about, k = C.site, link = (u, t) => `<a href="${esc(safeUrl(u))}"${ext(u)}>${esc(t)}</a>`;
      const contact = [k.email && `<li>${link('mailto:' + k.email, k.email)}</li>`, k.phone && `<li>${link('tel:' + k.phone.replace(/[^+\d]/g, ''), k.phone)}</li>`, k.location && `<li>${esc(k.location)}</li>`,
        ...(k.socials || []).map(s => `<li>${link(s.url, s.label)}</li>`)].filter(Boolean).join('');
      const gal = (a.gallery || []).filter(g => g.src);
      $('#list').innerHTML = `<div class="about${a.photo ? '' : ' no-photo'}">
        ${a.photo ? `<figure class="a-photo"><img src="${esc(safeUrl(a.photo))}" alt="${esc(k.name)}" onerror="this.parentNode.remove()"></figure>` : ''}
        <div class="a-text">${a.paragraphs.map(p => `<p>${esc(p)}</p>`).join('')}
          <h2>Contact</h2><ul class="contact">${contact}</ul>
          ${gal.length ? `<div class="gallery">${gal.map(g => `<figure><img src="${esc(safeUrl(g.src))}" alt="${esc(g.caption)}" loading="lazy" onerror="this.parentNode.remove()">${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}</figure>`).join('')}</div>` : ''}</div>
        <div class="a-side"><h2>Interests</h2><ul>${a.interests.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
          <h2>Path</h2><ul>${a.timeline.map(t => `<li>${esc(t.title)}<small>${[t.place, t.period].filter(Boolean).map(esc).join(', ')}</small></li>`).join('')}</ul></div></div>`;
    }
  };
  if (R[page]) { chrome(); R[page](); }   /* admin.html has no data-page: it only needs window.Portfolio */
})();
