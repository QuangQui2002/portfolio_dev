/* =====================================================================
 *  Main — render nội dung từ CV_DATA + tương tác
 * ===================================================================== */
(function () {
  let D = window.CV_DATA; // dữ liệu dự phòng (data/cv-data.js), sẽ được thay bằng dữ liệu từ API
  let P = D.profile;
  const CFG = window.APP_CONFIG || { apiBase: '', apiTimeoutMs: 8000 };
  const API_ENABLED = location.protocol.startsWith('http') || !!CFG.apiBase;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const LANG_COLORS = {
    JavaScript: '#f7df1e', TypeScript: '#3178c6', CSS: '#7c5cbf', HTML: '#e34c26', 'C#': '#3fb950',
    Dart: '#00b4ab', Vue: '#41b883', Kotlin: '#a97bff', Java: '#b07219', Python: '#3572a5', PHP: '#4f5d95',
  };

  let avatarSrc = null;
  let avatarReady = Promise.resolve();

  /* ---------- API ---------- */
  async function api(path, opts = {}) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), CFG.apiTimeoutMs || 8000);
    try {
      const res = await fetch(`${CFG.apiBase || ''}/api${path}`, {
        ...opts,
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || `HTTP ${res.status}`);
      return body;
    } finally {
      clearTimeout(timer);
    }
  }

  /** Lấy dữ liệu CV từ backend; lỗi/không có backend → dùng data/cv-data.js */
  async function loadData() {
    if (!API_ENABLED) return;
    try {
      const data = await api('/cv');
      if (data && data.profile && data.profile.name) {
        D = data;
        P = D.profile;
        window.CV_DATA = D;
      }
    } catch (err) {
      console.info('[cv] Không lấy được dữ liệu từ API, dùng dữ liệu cục bộ.', err.message);
    }
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3600);
  }

  /* ---------- Years of experience ---------- */
  function yearsSince(ym) {
    const [y, m] = ym.split('-').map(Number);
    const now = new Date();
    return Math.max(1, Math.floor((now.getFullYear() * 12 + now.getMonth() - (y * 12 + m - 1)) / 12));
  }

  /* ================= HERO ================= */
  function renderHero() {
    const name = $('#heroName');
    name.textContent = P.name;
    name.dataset.text = P.name;
    $('#heroIntro').textContent = P.intro;

    const socials = [
      ...P.links.map((l) => ({ url: l.url, icon: l.icon, label: l.label })),
      { url: `mailto:${P.email}`, icon: 'fa-solid fa-envelope', label: 'Email' },
    ];
    $('#heroSocials').innerHTML = socials
      .map((s) => `<a class="social" href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.label)}" title="${esc(s.label)}"><i class="${s.icon}"></i></a>`)
      .join('');

    // orbit icons
    const icons = ['fa-brands fa-html5', 'fa-brands fa-css3-alt', 'fa-brands fa-js', 'fa-brands fa-node-js', 'fa-solid fa-database', 'fa-brands fa-git-alt', 'fa-brands fa-github'];
    $('#orbit').innerHTML = icons
      .map((ic, i) => {
        const a = (i / icons.length) * Math.PI * 2;
        const x = Math.cos(a) * 50, y = Math.sin(a) * 50;
        return `<span class="orbit-item" style="left:${50 + x}%;top:${50 + y}%"><i class="${ic}"></i></span>`;
      })
      .join('');

    // code card
    const lines = [
      `<span class="tok-k">const</span> <span class="tok-v">${esc(P.shortName.toLowerCase())}</span> <span class="tok-p">=</span> {`,
      `  role: <span class="tok-s">"${esc(P.title)}"</span>,`,
      `  focus: <span class="tok-s">"${esc(P.orientation)}"</span>,`,
      `  stack: [<span class="tok-s">"Node.js"</span>, <span class="tok-s">"Express"</span>, <span class="tok-s">"MySQL"</span>],`,
      `  location: <span class="tok-s">"${esc(P.location)}"</span>,`,
      ...(() => {
        const ai = (D.skills.find((s) => /^ai\b/i.test(s.group)) || {}).items || [];
        return ai.length ? [`  agents: [${ai.slice(0, 3).map((t) => `<span class="tok-s">"${esc(t)}"</span>`).join(', ')}],`] : [];
      })(),
      `  coffee: <span class="tok-b">Infinity</span>,`,
      `  openToWork: <span class="tok-b">true</span>`,
      `};`,
    ];
    const code = $('#codeCard');
    code.innerHTML = '';
    lines.forEach((l, i) => setTimeout(() => (code.innerHTML += l + '\n'), 900 + i * 160));
  }

  function typeRoles() {
    const el = $('#typed');
    const roles = P.roles;
    let r = 0, c = 0, deleting = false;
    (function tick() {
      const word = roles[r];
      el.textContent = word.slice(0, c);
      if (!deleting && c < word.length) { c++; return setTimeout(tick, 70); }
      if (!deleting) { deleting = true; return setTimeout(tick, 1700); }
      if (c > 0) { c--; return setTimeout(tick, 35); }
      deleting = false; r = (r + 1) % roles.length;
      setTimeout(tick, 300);
    })();
  }

  function avatarPlaceholder() {
    const parts = P.name.trim().split(/\s+/);
    const ini = (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a4470"/><stop offset="1" stop-color="#18294a"/></linearGradient>
      <linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs>
      <rect width="400" height="400" fill="url(#g)"/>
      <text x="200" y="208" text-anchor="middle" dominant-baseline="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="800" font-size="130" fill="url(#t)">${ini}</text>
</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  async function loadAvatar() {
    const img = $('#heroAvatar');
    avatarSrc = await ImageKit.findAvatar(P.avatar);
    if (avatarSrc && /^https?:/.test(avatarSrc) && !avatarSrc.startsWith(location.origin)) img.crossOrigin = 'anonymous';
    img.src = avatarSrc || avatarPlaceholder();
    img.alt = `Ảnh đại diện ${P.name}`;
  }

  /* ================= ABOUT ================= */
  function renderAbout() {
    $('#aboutSummary').innerHTML = esc(P.summary).replace(/(Full-Stack|Node\.js, Express\.js, MySQL)/g, '<strong>$1</strong>');
    const items = [
      { icon: 'fa-solid fa-user-tie', label: 'vị trí', value: `${P.title}` },
      { icon: 'fa-solid fa-compass', label: 'định hướng', value: P.orientation },
      { icon: 'fa-solid fa-phone', label: 'điện thoại', value: P.phone, href: `tel:${P.phone.replace(/\s/g, '')}` },
      { icon: 'fa-solid fa-envelope', label: 'email', value: P.email, href: `mailto:${P.email}` },
      { icon: 'fa-solid fa-location-dot', label: 'địa điểm', value: P.location },
      P.birthday && { icon: 'fa-solid fa-cake-candles', label: 'ngày sinh', value: P.birthday },
    ].filter(Boolean);
    $('#infoList').innerHTML = items
      .map((i) => `<li><i class="${i.icon}"></i><div><small>${esc(i.label)}</small>${i.href ? `<a href="${esc(i.href)}">${esc(i.value)}</a>` : `<span>${esc(i.value)}</span>`}</div></li>`)
      .join('');

    const techCount = D.skills.reduce((n, s) => n + s.items.length, 0);
    const stats = [
      { n: yearsSince(D.careerStart), suffix: '+', label: 'Năm kinh nghiệm', icon: 'fa-solid fa-briefcase' },
      { n: D.github.repos, suffix: '', label: 'GitHub repositories', icon: 'fa-brands fa-github' },
      { n: D.projects.length, suffix: '+', label: 'Dự án đã làm', icon: 'fa-solid fa-diagram-project' },
      { n: techCount, suffix: '', label: 'Công nghệ & công cụ', icon: 'fa-solid fa-microchip' },
    ];
    $('#stats').innerHTML = stats
      .map((s) => `<div class="stat card"><i class="stat-icon ${s.icon}"></i><div class="stat-num"><span data-count="${s.n}">0</span><sup>${s.suffix}</sup></div><div class="stat-label">${esc(s.label)}</div></div>`)
      .join('');
  }

  /* ================= TIMELINE ================= */
  function renderTimeline() {
    const exp = D.experience
      .map(
        (x, i) => `<div class="tl-item card reveal ${x.current ? 'current' : ''}" data-delay="${i + 1}">
          <span class="tl-dot"></span>
          <span class="tl-period"><i class="fa-regular fa-calendar"></i>${esc(x.period)}${x.current ? ' <span class="tl-badge">● đang làm</span>' : ''}</span>
          <h4>${esc(x.role)}</h4>
          ${x.company ? `<div class="tl-sub">${esc(x.company)}</div>` : ''}
          <ul>${x.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        </div>`
      )
      .join('');
    $('#expTimeline').insertAdjacentHTML('beforeend', exp);

    const edu = D.education
      .map(
        (e, i) => `<div class="tl-item card reveal ${e.current ? 'current' : ''}" data-delay="${i + 1}">
          <span class="tl-dot"></span>
          <span class="tl-period"><i class="fa-regular fa-calendar"></i>${esc(e.period)}</span>
          <h4>${esc(e.school)}</h4>
          <div class="tl-sub"><i class="fa-solid fa-laptop-code"></i> Chuyên ngành: ${esc(e.major)}</div>
        </div>`
      )
      .join('');
    $('#eduTimeline').insertAdjacentHTML('beforeend', edu);
  }

  function timelineProgress() {
    $$('.timeline').forEach((tl) => {
      const r = tl.getBoundingClientRect();
      const vh = innerHeight * 0.75;
      const pct = Math.max(0, Math.min(1, (vh - r.top) / r.height));
      $('.timeline-line i', tl).style.height = `${pct * 100}%`;
    });
  }

  /* ================= SKILLS ================= */
  function renderSkills() {
    $('#skillsGrid').innerHTML = D.skills
      .map(
        (s, i) => `<div class="skill-card card reveal" data-delay="${(i % 2) + 1}"${s.desc ? ` title="${esc(s.desc)}"` : ''}>
          <div class="skill-head"><span class="skill-icon"><i class="${s.icon}"></i></span><h3>${esc(s.group)}</h3></div>
          <div class="tags">${s.items.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        </div>`
      )
      .join('');
    const all = D.skills.flatMap((s) => s.items);
    const html = all.map((t) => `<span>${esc(t)}</span>`).join('');
    $('#marquee').innerHTML = html + html;
  }

  /* ================= PROJECTS ================= */
  const projectImages = new Map();

  function renderProjects() {
    const grid = $('#projectsGrid');
    grid.innerHTML = D.projects
      .map((p, i) => {
        const color = LANG_COLORS[p.language] || '#7dd3fc';
        return `<article class="project-card card reveal" data-delay="${(i % 3) + 1}" data-index="${i}" data-lang="${esc(p.language)}" tabindex="0">
          <div class="project-thumb">
            <img src="${ImageKit.placeholder(p.name, p.language)}" alt="${esc(p.name)}" loading="lazy" />
            <span class="project-count mono" hidden></span>
            <div class="project-overlay"><span><i class="fa-solid fa-eye"></i> Xem chi tiết</span></div>
          </div>
          <div class="project-body">
            <span class="project-lang" style="--lang:${color}">${esc(p.language)}</span>
            <h3>${esc(p.name)}</h3>
            <p>${esc(p.description)}</p>
            <div class="tags">${p.tech.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
            <div class="project-links">
              ${p.github ? `<a class="icon-link" href="${esc(p.github)}" target="_blank" rel="noopener" aria-label="GitHub" data-stop><i class="fa-brands fa-github"></i></a>` : ''}
              ${p.demo ? `<a class="icon-link" href="${esc(p.demo)}" target="_blank" rel="noopener" aria-label="Demo" data-stop><i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}
            </div>
          </div>
        </article>`;
      })
      .join('');

    // load images per project folder
    D.projects.forEach(async (p, i) => {
      const res = await ImageKit.loadProjectImages(p);
      projectImages.set(i, res);
      const card = grid.querySelector(`[data-index="${i}"]`);
      if (res.cover) {
        const img = card.querySelector('.project-thumb img');
        img.style.opacity = 0;
        img.onload = () => { img.style.transition = 'opacity .6s, transform .8s'; img.style.opacity = 1; };
        img.src = res.cover;
      }
      if (res.images.length > 1) {
        const badge = card.querySelector('.project-count');
        badge.hidden = false;
        badge.innerHTML = `<i class="fa-regular fa-images"></i> ${res.images.length}`;
      }
    });

    grid.addEventListener('click', (e) => {
      if (e.target.closest('[data-stop]')) return;
      const card = e.target.closest('.project-card');
      if (card) openProject(+card.dataset.index);
    });
    grid.addEventListener('keydown', (e) => {
      const card = e.target.closest('.project-card');
      if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openProject(+card.dataset.index); }
    });

    // filters
    const langs = [...new Set(D.projects.map((p) => p.language))];
    const count = (l) => D.projects.filter((p) => p.language === l).length;
    $('#filters').innerHTML =
      `<button class="filter active" data-filter="*">Tất cả<b>${D.projects.length}</b></button>` +
      langs.map((l) => `<button class="filter" data-filter="${esc(l)}">${esc(l)}<b>${count(l)}</b></button>`).join('');
    $('#filters').addEventListener('click', (e) => {
      const btn = e.target.closest('.filter');
      if (!btn) return;
      $$('.filter').forEach((b) => b.classList.toggle('active', b === btn));
      const f = btn.dataset.filter;
      $$('.project-card', grid).forEach((c) => {
        const show = f === '*' || c.dataset.lang === f;
        c.classList.toggle('hide', !show);
        c.classList.remove('pop');
        if (show) { void c.offsetWidth; c.classList.add('pop', 'in'); }
      });
    });

    const more = $('#githubMore');
    more.href = `https://github.com/${D.github.username}?tab=repositories`;
  }

  /* ---------- Project modal + gallery ---------- */
  let gallery = { list: [], i: 0 };

  function openProject(i) {
    const p = D.projects[i];
    const res = projectImages.get(i) || { images: [] };
    const list = res.images.length ? res.images : [ImageKit.placeholder(p.name, p.language)];
    gallery = { list, i: 0 };

    $('#pmLang').textContent = `// ${p.language}`;
    $('#pmTitle').textContent = p.name;
    $('#pmDesc').textContent = p.description;
    $('#pmHighlights').innerHTML = (p.highlights || []).map((h) => `<li>${esc(h)}</li>`).join('') || '<li>Đang cập nhật.</li>';
    $('#pmTech').innerHTML = p.tech.map((t) => `<span class="tag">${esc(t)}</span>`).join('');
    $('#pmLinks').innerHTML = [
      p.github && `<a class="btn btn-ghost btn-sm" href="${esc(p.github)}" target="_blank" rel="noopener"><i class="fa-brands fa-github"></i> Source code</a>`,
      p.demo && `<a class="btn btn-primary btn-sm" href="${esc(p.demo)}" target="_blank" rel="noopener"><i class="fa-solid fa-rocket"></i> Xem demo</a>`,
    ].filter(Boolean).join('');

    $('#pmStage').innerHTML = list.map((src, k) => `<img src="${esc(src)}" alt="${esc(p.name)} — ảnh ${k + 1}" class="${k === 0 ? 'active' : ''}" />`).join('');
    $('#pmThumbs').innerHTML = list.length > 1 ? list.map((src, k) => `<button data-k="${k}" class="${k === 0 ? 'active' : ''}"><img src="${esc(src)}" alt="" /></button>`).join('') : '';
    const multi = list.length > 1;
    $('#pmPrev').style.display = $('#pmNext').style.display = multi ? '' : 'none';
    updateGallery();
    openModal($('#projectModal'));
  }

  function updateGallery() {
    $$('#pmStage img').forEach((img, k) => img.classList.toggle('active', k === gallery.i));
    $$('#pmThumbs button').forEach((b, k) => b.classList.toggle('active', k === gallery.i));
    $('#pmCount').textContent = `${gallery.i + 1} / ${gallery.list.length}`;
    const active = $(`#pmThumbs button[data-k="${gallery.i}"]`);
    if (active) active.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }
  function go(delta) {
    if (gallery.list.length < 2) return;
    gallery.i = (gallery.i + delta + gallery.list.length) % gallery.list.length;
    updateGallery();
  }

  /* ---------- Generic modal ---------- */
  let lastFocus;
  function openModal(m) {
    lastFocus = document.activeElement;
    m.classList.add('open');
    m.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    setTimeout(() => { const c = m.querySelector('.modal-close'); if (c) c.focus({ preventScroll: true }); }, 50);
  }
  function closeModal(m) {
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
    if (!$('.modal.open')) document.body.classList.remove('no-scroll');
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  /* ================= CONTACT ================= */
  function renderContact() {
    const cards = [
      { icon: 'fa-solid fa-envelope', label: 'email', value: P.email, url: `mailto:${P.email}` },
      { icon: 'fa-solid fa-phone', label: 'điện thoại', value: P.phone, url: `tel:${P.phone.replace(/\s/g, '')}` },
      ...P.links.filter((l) => l.key !== 'portfolio').map((l) => ({ icon: l.icon, label: l.label.toLowerCase(), value: l.value, url: l.url, ext: true })),
    ];
    $('#contactCards').innerHTML = cards
      .map(
        (c) => `<a class="contact-card card" href="${esc(c.url)}" ${c.ext ? 'target="_blank" rel="noopener"' : ''}>
          <i class="ic ${c.icon}"></i><div><small>${esc(c.label)}</small><b>${esc(c.value)}</b></div>
          <i class="arrow fa-solid fa-arrow-right"></i></a>`
      )
      .join('');

    $('#contactForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = e.target;
      const f = Object.fromEntries(new FormData(form));
      const btn = form.querySelector('button[type="submit"]');

      if (D.source === 'api') {
        btn.disabled = true;
        try {
          await api('/contact', { method: 'POST', body: JSON.stringify(f) });
          form.reset();
          toast('Đã gửi tin nhắn — cảm ơn bạn! ✔');
        } catch (err) {
          toast(err.message || 'Gửi thất bại, vui lòng thử lại.');
        } finally {
          btn.disabled = false;
        }
        return;
      }
      // Không có backend → mở ứng dụng email
      const subject = `[Portfolio] Liên hệ từ ${f.name}`;
      const body = `${f.message}\n\n— ${f.name} (${f.email})`;
      location.href = `mailto:${P.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      toast('Đang mở ứng dụng email của bạn…');
    });
    $('#copyright').textContent = `© ${new Date().getFullYear()} ${P.name}. All rights reserved.`;
  }

  /* ================= CV MODAL ================= */
  function setupCV() {
    const modal = $('#cvModal');
    const ui = { toast, loading: (on) => $('#cvLoading').classList.toggle('show', on) };

    const build = () => {
      $('#cvSheet').innerHTML = CVPdf.buildSheet(D, avatarSrc);
      const img = $('#cvSheet img');
      if (img) img.addEventListener('load', CVPdf.fitPreview, { once: true });
    };
    const open = () => {
      build();
      openModal(modal);
      requestAnimationFrame(CVPdf.fitPreview);
    };
    $$('[data-open-cv]').forEach((b) => b.addEventListener('click', open));
    addEventListener('resize', () => modal.classList.contains('open') && CVPdf.fitPreview());
    // Ctrl+P ở bất kỳ đâu cũng in ra tờ CV
    addEventListener('beforeprint', () => { if (!$('#cvSheet').innerHTML.trim()) build(); });
    // Link trực tiếp tới bản xem trước CV: index.html#cv
    if (location.hash === '#cv') avatarReady.then(open);
    $('#downloadPdf').addEventListener('click', () => CVPdf.download(D, ui));
    $('#printPdf').addEventListener('click', () => CVPdf.printCV());
  }

  /* ================= NAV / SCROLL ================= */
  function setupNav() {
    const nav = $('#nav');
    const progress = $('#scrollProgress');
    const toTop = $('#toTop');
    const toggle = $('#navToggle');
    const links = $('#navLinks');

    function onScroll() {
      const y = scrollY;
      nav.classList.toggle('scrolled', y > 20);
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      toTop.classList.toggle('show', y > 600);
      timelineProgress();
    }
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
    toggle.addEventListener('click', () => { toggle.classList.toggle('open'); links.classList.toggle('open'); });
    links.addEventListener('click', (e) => { if (e.target.closest('a')) { toggle.classList.remove('open'); links.classList.remove('open'); } });

    // active section
    const map = new Map($$('[data-nav]').map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.isIntersecting) {
          $$('[data-nav]').forEach((a) => a.classList.remove('active'));
          const a = map.get(en.target.id);
          if (a) a.classList.add('active');
        }
      }),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    $$('main section[id]').forEach((s) => io.observe(s));
  }

  function setupReveal() {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        // bỏ delay sau khi hiện xong để hover phản hồi ngay
        setTimeout(() => en.target.removeAttribute('data-delay'), 1400);
        $$('[data-count]', en.target).forEach((n) => {
          if (n.dataset.done) return;
          n.dataset.done = 1;
          FX.countUp(n, +n.dataset.count);
        });
        io.unobserve(en.target);
      }),
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    $$('.reveal').forEach((el) => io.observe(el));
  }

  function setupModals() {
    $$('.modal').forEach((m) => m.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(m); }));
    $('#pmPrev').addEventListener('click', () => go(-1));
    $('#pmNext').addEventListener('click', () => go(1));
    $('#pmThumbs').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) { gallery.i = +b.dataset.k; updateGallery(); }
    });
    // swipe
    let sx = null;
    $('#pmStage').addEventListener('pointerdown', (e) => (sx = e.clientX));
    $('#pmStage').addEventListener('pointerup', (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 40) go(e.clientX < sx ? 1 : -1); sx = null; });

    document.addEventListener('keydown', (e) => {
      const open = $('.modal.open');
      if (!open) return;
      if (e.key === 'Escape') closeModal(open);
      if (open.id === 'projectModal' && e.key === 'ArrowRight') go(1);
      if (open.id === 'projectModal' && e.key === 'ArrowLeft') go(-1);
    });
  }

  /* ================= PRELOADER ================= */
  function boot() {
    return new Promise((resolve) => {
      const pre = $('#preloader');
      if (FX.reduceMotion || sessionStorage.getItem('booted')) { pre.classList.add('done'); return resolve(); }
      const log = $('#bootLog');
      const bar = $('#bootBar');
      const steps = [
        '> booting portfolio.sys',
        '> loading profile: ' + P.name,
        '> mounting skills [' + D.skills.length + ' modules]',
        '> fetching projects [' + D.projects.length + ']',
        '> compiling CV ... ',
      ];
      let i = 0;
      (function next() {
        if (i < steps.length) {
          log.innerHTML += esc(steps[i]) + ' <span class="ok">✔</span>\n';
          bar.style.width = `${((i + 1) / steps.length) * 100}%`;
          i++;
          return setTimeout(next, 230);
        }
        setTimeout(() => { pre.classList.add('done'); sessionStorage.setItem('booted', 1); resolve(); }, 250);
      })();
    });
  }

  /* ================= INIT ================= */
  document.addEventListener('DOMContentLoaded', async () => {
    await loadData();
    renderHero();
    renderAbout();
    renderTimeline();
    renderSkills();
    renderProjects();
    renderContact();
    avatarReady = loadAvatar();

    FX.particleNetwork($('#bgCanvas'));
    FX.cursorGlow($('#cursorGlow'));
    FX.spotlight();
    $$('[data-tilt]').forEach((el) => FX.tilt(el, 12));

    setupNav();
    setupModals();
    setupCV();

    await boot();
    setupReveal();
    typeRoles();
    const name = $('#heroName');
    setTimeout(() => { name.classList.add('glitching'); setTimeout(() => name.classList.remove('glitching'), 950); }, 700);
  });
})();
