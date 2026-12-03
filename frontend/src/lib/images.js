/* =====================================================================
 *  Ảnh — Vite tự liệt kê mọi ảnh trong src/assets/images/ lúc build
 *  (import.meta.glob), nên đặt tên file tuỳ ý, không cần khai báo.
 *
 *  Thứ tự ảnh trong 1 thư mục dự án:
 *    cover (trong cv-data) → images (trong cv-data) → cover.* → 1, 2, 3… → còn lại theo tên
 * ===================================================================== */
// (Vite yêu cầu tham số của import.meta.glob là giá trị viết trực tiếp, không dùng biến)
const avatarGlob = import.meta.glob('../assets/images/avatar/*.{jpg,jpeg,png,webp,gif,avif,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const projectGlob = import.meta.glob('../assets/images/projects/*/*.{jpg,jpeg,png,webp,gif,avif,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const collator = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });
const baseName = (f) => f.replace(/\.[^.]+$/, '').toLowerCase();
const rank = (f) => (baseName(f) === 'cover' ? -1 : /^\d+$/.test(baseName(f)) ? Number(baseName(f)) : Infinity);
const byRank = (a, b) => (rank(a.name) === rank(b.name) ? collator.compare(a.name, b.name) : rank(a.name) - rank(b.name));

/** { folder: [{ name, url }] } đã sắp xếp */
const projectMap = {};
for (const [path, url] of Object.entries(projectGlob)) {
  const [, folder, name] = path.match(/projects\/([^/]+)\/([^/]+)$/);
  (projectMap[folder] ||= []).push({ name: name.normalize('NFC'), url });
}
Object.values(projectMap).forEach((list) => list.sort(byRank));

const avatarList = Object.entries(avatarGlob)
  .map(([path, url]) => ({ name: path.split('/').pop(), url }))
  .sort(byRank);
const localAvatar = (avatarList.find((f) => /^avatar\./i.test(f.name)) || avatarList[0] || {}).url || null;

export const isFullUrl = (s) => /^(https?:|data:|blob:|\/)/.test(s || '');

/** Ảnh đại diện: URL đầy đủ trong dữ liệu (Supabase) hoặc ảnh trong thư mục avatar/ */
export function avatarUrl(profile) {
  return isFullUrl(profile?.avatar) ? profile.avatar : localAvatar;
}

/** { cover, images[] } của 1 dự án */
export function projectImages(project) {
  const listed = Array.isArray(project.images) ? project.images : null;

  // Dữ liệu từ API (Supabase): URL đầy đủ, dùng đúng thứ tự backend trả về
  if (listed && listed.every(isFullUrl)) {
    const list = project.cover && !listed.includes(project.cover) ? [project.cover, ...listed] : listed;
    return { cover: project.cover || list[0] || null, images: list };
  }

  const files = projectMap[project.folder] || [];
  const priority = [project.cover, ...(listed || [])].filter(Boolean).map((n) => n.normalize('NFC'));
  const first = [...new Set(priority)].map((n) => files.find((f) => f.name === n)).filter(Boolean);
  const ordered = [...first, ...files.filter((f) => !first.includes(f))].map((f) => f.url);
  return { cover: ordered[0] || null, images: ordered };
}

const escXml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const svgUrl = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

/** Ảnh giữ chỗ (SVG) khi dự án chưa có ảnh */
export function placeholder(title, sub) {
  const initials = title.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22385c"/><stop offset="1" stop-color="#18294a"/></linearGradient>
      <linearGradient id="t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#38bdf8"/></linearGradient>
      <pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#7dd3fc" stroke-opacity=".07"/></pattern>
    </defs>
    <rect width="800" height="500" fill="url(#g)"/><rect width="800" height="500" fill="url(#p)"/>
    <circle cx="640" cy="90" r="160" fill="#38bdf8" fill-opacity=".16"/>
    <g font-family="JetBrains Mono, monospace" fill="#7dd3fc" fill-opacity=".35" font-size="18">
      <text x="48" y="70">const project = {</text>
      <text x="80" y="100">name: "${escXml(title)}",</text>
      <text x="80" y="130">stack: "${escXml(sub || '')}"</text>
      <text x="48" y="160">};</text>
    </g>
    <text x="400" y="330" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="800" font-size="120" fill="url(#t)">${escXml(initials)}</text>
  </svg>`);
}

/** Ảnh đại diện giữ chỗ: 2 chữ cái đầu của tên */
export function avatarPlaceholder(name) {
  const parts = name.trim().split(/\s+/);
  const ini = (((parts[parts.length - 2] || '')[0] || '') + (parts[parts.length - 1][0] || '')).toUpperCase();
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a4470"/><stop offset="1" stop-color="#18294a"/></linearGradient>
    <linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs>
    <rect width="400" height="400" fill="url(#g)"/>
    <text x="200" y="208" text-anchor="middle" dominant-baseline="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="800" font-size="130" fill="url(#t)">${escXml(ini)}</text>
  </svg>`);
}
