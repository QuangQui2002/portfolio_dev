/* =====================================================================
 *  Image helpers — tự dò ảnh trong thư mục theo quy ước tên file
 *  cover.(jpg|png|webp|jpeg), 1.(...), 2.(...), ...
 * ===================================================================== */
(function () {
  const EXTS = ['jpg', 'png', 'webp', 'jpeg', 'JPG', 'PNG'];
  const MAX_IMAGES = 30;

  function probe(src) {
    return new Promise((resolve) => {
      const img = new Image();
      // Ảnh khác domain (Supabase) tải ở chế độ CORS để dùng lại được khi xuất PDF
      if (/^https?:/.test(src) && !src.startsWith(location.origin)) img.crossOrigin = 'anonymous';
      img.onload = () => resolve(src);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  /** Thử lần lượt các đuôi file, trả về đường dẫn đầu tiên tồn tại */
  async function findFirst(base) {
    const results = await Promise.all(EXTS.map((e) => probe(`${base}.${e}`)));
    return results.find(Boolean) || null;
  }

  const isFullUrl = (s) => /^(https?:|data:|blob:|\/)/.test(s);
  // Tên file có dấu cách / tiếng Việt → mã hoá từng đoạn đường dẫn
  const encPath = (p) => p.split('/').map(encodeURIComponent).join('/');
  // Danh sách ảnh do server quét sẵn (data/image-manifest.js) — có thể chưa có
  const manifest = () => window.IMAGE_MANIFEST || null;

  async function findAvatar(base) {
    if (!base) return null;
    if (isFullUrl(base)) return probe(base); // URL từ Supabase Storage
    const m = manifest();
    if (m && m.avatar) return (await probe(encPath(m.avatar))) || findFirst(base);
    return findFirst(base);
  }

  /** Đưa ảnh bìa (nếu chỉ định) lên đầu danh sách */
  function withCover(list, cover) {
    if (cover && list.includes(cover)) list = [cover, ...list.filter((s) => s !== cover)];
    return { cover: list[0] || null, images: list };
  }

  /** Trả về { cover, images[] } của 1 dự án */
  async function loadProjectImages(project) {
    const dir = `images/projects/${project.folder}`;
    const full = (f) => (isFullUrl(f) ? f : encPath(`${dir}/${f}`));
    const coverSrc = project.cover && full(project.cover);
    const m = manifest();
    const scanned = m && m.projects && project.folder in m.projects ? m.projects[project.folder].map(full) : null;
    const listed = Array.isArray(project.images) ? project.images.map(full) : null;

    // 1) URL từ API (Supabase): dùng đúng danh sách; rỗng = dự án chưa có ảnh
    if (listed && listed.every(isFullUrl)) return withCover(listed, coverSrc);
    // 2) Ảnh trong thư mục (server đã quét, tên file tuỳ ý).
    //    `images` trong cv-data.js chỉ để sắp thứ tự; ảnh mới thêm vẫn tự hiện ở cuối.
    if (scanned) {
      const first = (listed || []).filter((s) => scanned.includes(s));
      return withCover([...first, ...scanned.filter((s) => !first.includes(s))], coverSrc);
    }
    if (listed && listed.length) return withCover(listed, coverSrc);
    // 3) Không có manifest (mở thẳng index.html lần đầu) → dò theo tên cover / 1 / 2 …
    const cover = await findFirst(`${dir}/cover`);
    const images = [];
    for (let i = 1; i <= MAX_IMAGES; i++) {
      const src = await findFirst(`${dir}/${i}`);
      if (!src) break;
      images.push(src);
    }
    if (cover) images.unshift(cover);
    return { cover: cover || images[0] || null, images };
  }

  /** Ảnh giữ chỗ (SVG) khi dự án chưa có ảnh */
  function placeholder(title, sub) {
    const initials = title
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#22385c"/><stop offset="1" stop-color="#18294a"/>
        </linearGradient>
        <linearGradient id="t" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#38bdf8"/>
        </linearGradient>
        <pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="#7dd3fc" stroke-opacity=".07"/>
        </pattern>
      </defs>
      <rect width="800" height="500" fill="url(#g)"/>
      <rect width="800" height="500" fill="url(#p)"/>
      <circle cx="640" cy="90" r="160" fill="#38bdf8" fill-opacity=".16"/>
      <g font-family="JetBrains Mono, monospace" fill="#7dd3fc" fill-opacity=".35" font-size="18">
        <text x="48" y="70">const project = {</text>
        <text x="80" y="100">name: "${esc(title)}",</text>
        <text x="80" y="130">stack: "${esc(sub || '')}"</text>
        <text x="48" y="160">};</text>
      </g>
      <text x="400" y="330" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="800" font-size="120" fill="url(#t)">${esc(initials)}</text>
      <text x="400" y="400" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="20" fill="#a9bad0">images/projects/…/cover.jpg</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  window.ImageKit = { findAvatar, loadProjectImages, placeholder };
})();
