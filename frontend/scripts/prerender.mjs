/* =====================================================================
 *  Chạy sau `vite build`: tạo sẵn HTML riêng cho từng đường dẫn để
 *  Google / Facebook / Zalo / LinkedIn đọc được tiêu đề, mô tả, ảnh xem trước
 *  (các trang này không chạy JavaScript khi tạo bản xem trước link).
 *
 *    dist/about.html, dist/projects/passbee.html, dist/blog/<slug>.html …
 *    dist/sitemap.xml, dist/robots.txt
 *
 *  Địa chỉ website (để link tuyệt đối): `siteUrl` trong src/data/cv-data.js, nếu trống thì lấy SITE_URL
 *  (Render: tự lấy RENDER_EXTERNAL_URL; Vercel: VERCEL_PROJECT_PRODUCTION_URL).
 * ===================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { marked } from 'marked';
import { postFromMarkdown } from '../src/lib/frontmatter.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SRC = path.join(ROOT, 'src');

const data = (await import(pathToFileURL(path.join(SRC, 'data/cv-data.js')).href)).default;
const SITE = (
  data.siteUrl ||
  process.env.SITE_URL ||
  process.env.VITE_SITE_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
).replace(/\/$/, '');

const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const assets = fs.readdirSync(path.join(DIST, 'assets'));

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const abs = (p) => (/^https?:/.test(p) ? p : `${SITE}${p}`);
const clip = (s, n = 200) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

/** Tìm file ảnh đã build (vd "dashboard.png" → /assets/dashboard-AbC123.png) */
function builtAsset(file) {
  if (!file) return null;
  const name = file.normalize('NFC').replace(/\.[^.]+$/, '');
  const ext = path.extname(file);
  const hit = assets.find((a) => a.normalize('NFC').startsWith(`${name}-`) && a.endsWith(ext));
  return hit ? `/assets/${encodeURIComponent(hit)}` : null;
}
function projectCover(p) {
  const dir = path.join(SRC, 'assets/images/projects', p.folder);
  const first = p.cover || (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort()[0] : null);
  return builtAsset(first);
}

const P = data.profile;
const BASE_TITLE = `${P.name} — ${P.title}`;
const DEFAULT_IMG = '/og-image.jpg';

function head({ title, description, image = DEFAULT_IMG, url, type = 'website', jsonLd }) {
  const full = title ? `${title} | ${BASE_TITLE}` : BASE_TITLE;
  const desc = clip(description || P.summary);
  const tags = [
    `<title>${esc(full)}</title>`,
    `<meta name="description" content="${esc(desc)}" />`,
    SITE && `<link rel="canonical" href="${esc(abs(url))}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="${esc(P.name)}" />`,
    `<meta property="og:title" content="${esc(full)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    SITE && `<meta property="og:url" content="${esc(abs(url))}" />`,
    `<meta property="og:image" content="${esc(SITE ? abs(image) : image)}" />`,
    `<meta property="og:locale" content="vi_VN" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(full)}" />`,
    `<meta name="twitter:description" content="${esc(desc)}" />`,
    `<meta name="twitter:image" content="${esc(SITE ? abs(image) : image)}" />`,
    jsonLd && `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ];
  return tags.filter(Boolean).join('\n  ');
}

function render(page) {
  // Giữ lại mốc <!--seo-->: server dùng để chèn thẻ cho bài blog đăng từ trang quản trị
  let html = template.replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => `<!--seo-->\n  ${head(page)}\n  <!--/seo-->`);
  if (page.body) html = html.replace('<!--prerender-->', () => `<div class="prerender">${page.body}</div>`);
  return html;
}

function write(urlPath, html) {
  const file = urlPath === '/' ? path.join(DIST, 'index.html') : path.join(DIST, `${urlPath.slice(1)}.html`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

/* ---------- Danh sách trang ---------- */
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: P.name,
  jobTitle: P.title,
  email: `mailto:${P.email}`,
  ...(data.show?.location ? { address: { '@type': 'PostalAddress', addressLocality: P.location } } : {}),
  sameAs: P.links.map((l) => l.url),
  ...(SITE ? { url: SITE } : {}),
};

const pages = [
  // index.html cũng là trang dự phòng cho mọi đường dẫn khác → không chèn nội dung riêng
  { url: '/', jsonLd: person },
  { url: '/about', title: 'Giới thiệu' },
  ...(data.show?.experience ? [{ url: '/experience', title: 'Học vấn & Kinh nghiệm' }] : []),
  { url: '/skills', title: 'Kỹ năng' },
  { url: '/projects', title: 'Dự án', description: `Các dự án của ${P.name}: ${data.projects.map((p) => p.name).join(', ')}.` },
  { url: '/services', title: 'Dịch vụ', description: (data.services || []).map((s) => s.title).join(' · ') },
  { url: '/contact', title: 'Liên hệ', description: `Liên hệ ${P.name}: ${P.email}` },
  ...(data.show?.uses ? [{ url: '/uses', title: 'Công cụ tôi dùng' }] : []),
  ...(data.show?.now ? [{ url: '/now', title: 'Bây giờ mình đang làm gì?' }] : []),
  ...(data.show?.guestbook ? [{ url: '/guestbook', title: 'Sổ lưu bút' }] : []),
  ...(data.show?.blog ? [{ url: '/blog', title: 'Blog' }] : []),
];

for (const p of data.projects) {
  pages.push({
    url: `/projects/${p.folder}`,
    title: p.name,
    description: p.description,
    image: projectCover(p) || DEFAULT_IMG,
    body: `<h1>${esc(p.name)}</h1><p>${esc(p.description)}</p><ul>${(p.highlights || []).map((h) => `<li>${esc(h)}</li>`).join('')}</ul>`,
  });
}

const blogDir = path.join(SRC, 'content/blog');
const posts = data.show?.blog && fs.existsSync(blogDir)
  ? fs
      .readdirSync(blogDir)
      .filter((f) => f.endsWith('.md'))
      .map((f) => postFromMarkdown(f.replace(/\.md$/, ''), fs.readFileSync(path.join(blogDir, f), 'utf8')))
      .filter((p) => !p.draft)
  : [];
for (const post of posts) {
  pages.push({
    url: `/blog/${post.slug}`,
    title: post.title,
    description: post.summary,
    image: post.cover || DEFAULT_IMG,
    type: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      datePublished: post.date,
      author: { '@type': 'Person', name: P.name },
      description: post.summary,
    },
    // Nội dung bài viết có sẵn trong HTML cho máy tìm kiếm
    body: `<article><h1>${esc(post.title)}</h1>${marked.parse(post.body)}</article>`,
  });
}

for (const page of pages) write(page.url, render(page));

/* ---------- sitemap.xml + robots.txt ---------- */
if (SITE) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = pages
    .filter((p) => p.url !== '/guestbook')
    .map((p) => `  <url><loc>${esc(abs(p.url))}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n');
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
}
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n${SITE ? `Sitemap: ${SITE}/sitemap.xml\n` : ''}`);

console.log(`✔ Prerender: ${pages.length} trang${SITE ? ` · sitemap cho ${SITE}` : ' · (chưa đặt SITE_URL → bỏ qua sitemap, link tương đối)'}`);
