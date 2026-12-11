import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import { env, assertSupabaseEnv, assertAdminEnv } from './config/env.js';
import fs from 'node:fs';
import { errorHandler, notFound } from './middleware/error.js';
import { startKeepAlive } from './lib/keep-alive.js';
import { getContent } from './services/content.service.js';

// Chỉ nạp code Supabase/admin khi bật DATA_SOURCE=supabase
if (env.useSupabase) {
  assertSupabaseEnv();
  assertAdminEnv();
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
// Frontend Vue đã build (npm run build) — nằm ở frontend/dist
const FRONTEND_DIR = path.join(ROOT, 'frontend', 'dist');
const INDEX_HTML = path.join(FRONTEND_DIR, 'index.html');
const ADMIN_DIR = path.join(ROOT, 'admin');
if (!fs.existsSync(INDEX_HTML)) {
  console.warn('⚠ Chưa có frontend/dist — chạy `npm run build` ở thư mục gốc trước khi dùng server này.');
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // Render đứng sau proxy → lấy đúng IP cho rate-limit

/* ---------- Bảo mật header + CSP ---------- */
const supabaseOrigin = env.useSupabase ? [new URL(env.supabaseUrl).origin] : [];
const csp = (extraScript = []) => ({
  useDefaults: true,
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", 'https://cdnjs.cloudflare.com', 'https://unpkg.com', ...extraScript],
    styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://cdnjs.cloudflare.com'],
    fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com', 'https://cdnjs.cloudflare.com'],
    // https: — ảnh trong bài blog có thể dán từ bất kỳ link nào; cũng dùng cho ảnh sổ lưu bút, biểu đồ GitHub
    imgSrc: ["'self'", 'data:', 'blob:', 'https:', ...supabaseOrigin],
    connectSrc: ["'self'", 'https://api.github.com', ...supabaseOrigin],
    frameAncestors: ["'none'"],
    formAction: ["'self'", 'mailto:'],
    upgradeInsecureRequests: env.isProd ? [] : null,
  },
});
// Trang admin dùng Vue (biên dịch template trên trình duyệt) nên cần 'unsafe-eval'
const adminHelmet = helmet({ contentSecurityPolicy: csp(["'unsafe-eval'"]) });
const siteHelmet = helmet({ contentSecurityPolicy: csp() });
app.use((req, res, next) => (req.path.startsWith('/admin') ? adminHelmet : siteHelmet)(req, res, next));

app.use(compression());

/* ---------- CORS (chỉ khi frontend đặt ở domain khác) ---------- */
if (env.corsOrigins.length) {
  app.use('/api', (req, res, next) => {
    const origin = req.get('origin');
    if (origin && env.corsOrigins.includes(origin)) {
      res.set({
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        Vary: 'Origin',
      });
    }
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });
}

app.use(express.json({ limit: '200kb' }));

/* ---------- API ---------- */
// Siêu nhẹ, không đụng database: dùng để giữ server không ngủ (keep-alive, cron-job.org, UptimeRobot…)
app.get('/api/ping', (req, res) => res.set('Cache-Control', 'no-store').type('text').send('pong'));
app.get('/api/health', (req, res) => res.json({ ok: true, dataSource: env.dataSource, time: new Date().toISOString() }));

if (env.useSupabase) {
  const { default: authRoutes } = await import('./routes/auth.routes.js');
  const { default: adminRoutes } = await import('./routes/admin.routes.js');
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
}
// Liên hệ, thống kê, GitHub, chatbot, blog, sổ lưu bút — tự tắt phần chưa cấu hình
const { default: featureRoutes } = await import('./routes/features.routes.js');
app.use('/api', featureRoutes);
app.use('/api', notFound);

/* ---------- Giao diện ---------- */
const HASHED = `${path.sep}assets${path.sep}`;
const staticOpts = {
  index: false, // index.html do route SPA bên dưới trả về
  setHeaders(res, filePath) {
    // File Vite build có mã hash trong tên (dist/assets/*) → cache vĩnh viễn.
    // Còn lại (index.html, trang admin) luôn kiểm tra bản mới.
    const immutable = filePath.startsWith(FRONTEND_DIR) && filePath.includes(HASHED);
    res.set('Cache-Control', immutable ? 'public, max-age=31536000, immutable' : 'no-cache');
  },
};
app.use('/admin', express.static(ADMIN_DIR, { ...staticOpts, index: 'index.html' }));
app.use(express.static(FRONTEND_DIR, staticOpts));
app.get('/admin/*', (req, res) => res.sendFile(path.join(ADMIN_DIR, 'index.html')));

// Bài blog đăng từ /admin không có HTML tạo sẵn lúc build → chèn tiêu đề, mô tả, ảnh khi có người mở
// (Facebook, Zalo, Google đọc các thẻ này mà không chạy JavaScript).
if (env.useSupabase && (await getContent()).show?.blog) {
  const { postPage } = await import('./services/post-page.service.js');
  app.get('/blog/:slug', async (req, res, next) => {
    try {
      const html = await postPage(req.params.slug, { indexHtml: INDEX_HTML, origin: (await getContent()).siteUrl || env.siteUrl || `${req.protocol}://${req.get('host')}` });
      if (html) return res.set('Cache-Control', 'no-cache').type('html').send(html);
    } catch (err) {
      console.warn('[blog]', err.message);
    }
    next(); // không phải bài trong database → xử lý như trang thường
  });
}

// Vue Router (history mode): /about, /projects/passbee, /cv… đều trả về trang của app.
// Nếu lúc build đã tạo sẵn HTML riêng cho đường dẫn đó (có thẻ SEO / ảnh xem trước) thì trả file đó.
// Đường dẫn có đuôi file (vd /assets/x.js bị thiếu) → 404 thật.
app.get('*', (req, res, next) => {
  if (path.extname(req.path) || !fs.existsSync(INDEX_HTML)) return next();
  let file = INDEX_HTML;
  try {
    const rel = path.normalize(decodeURIComponent(req.path)).replace(/^([/\\])+/, '').replace(/[/\\]+$/, '');
    const page = path.join(FRONTEND_DIR, `${rel}.html`);
    if (rel && page.startsWith(FRONTEND_DIR + path.sep) && fs.existsSync(page)) file = page;
  } catch {
    /* URL lỗi mã hoá → trả trang chính */
  }
  res.set('Cache-Control', 'no-cache').sendFile(file);
});

app.use(notFound);
app.use(errorHandler);

const server = app.listen(env.port, () => {
  console.log(`✔ Server chạy tại http://localhost:${env.port}  [dữ liệu: ${env.dataSource}]`);
  console.log(`  • Trang CV:    http://localhost:${env.port}/`);
  console.log(`  • Trang admin: http://localhost:${env.port}/admin${env.useSupabase ? '' : '  (đang tắt — đặt DATA_SOURCE=supabase để bật)'}`);
  startKeepAlive();
  if (!env.isProd) console.log('  (Ctrl + C để dừng)');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`✖ Cổng ${env.port} đang được dùng bởi chương trình khác.`);
    console.error('  → Tắt chương trình đó, hoặc đổi PORT trong backend/.env (vd PORT=3001).');
    process.exit(1);
  }
  throw err;
});
