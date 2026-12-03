import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import { env, assertSupabaseEnv, assertAdminEnv } from './config/env.js';
import { errorHandler, notFound } from './middleware/error.js';
import { writeManifest, watchImages } from './lib/image-manifest.js';

// Chỉ nạp code Supabase/admin khi bật DATA_SOURCE=supabase
if (env.useSupabase) {
  assertSupabaseEnv();
  assertAdminEnv();
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const FRONTEND_DIR = path.join(ROOT, 'frontend');
const ADMIN_DIR = path.join(ROOT, 'admin');

/* ---------- Danh sách ảnh (frontend/data/image-manifest.js) ---------- */
// Quét frontend/images/ mỗi lần khởi động; khi dev thì tự quét lại lúc thêm/xoá ảnh.
try {
  await writeManifest(FRONTEND_DIR);
  if (!env.isProd) watchImages(FRONTEND_DIR, () => console.log('↻ Đã cập nhật danh sách ảnh — F5 để xem'));
} catch (e) {
  console.warn('⚠ Không tạo được danh sách ảnh:', e.message);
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
    imgSrc: ["'self'", 'data:', 'blob:', ...supabaseOrigin],
    connectSrc: ["'self'", ...supabaseOrigin],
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
app.get('/api/health', (req, res) => res.json({ ok: true, dataSource: env.dataSource, time: new Date().toISOString() }));

if (env.useSupabase) {
  const { default: publicRoutes } = await import('./routes/public.routes.js');
  const { default: authRoutes } = await import('./routes/auth.routes.js');
  const { default: adminRoutes } = await import('./routes/admin.routes.js');
  app.use('/api', publicRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
} else {
  // Chế độ tĩnh: báo cho frontend dùng data/cv-data.js của chính nó
  app.get('/api/cv', (req, res) => res.set('Cache-Control', 'no-cache').json({ source: 'static' }));
}
app.use('/api', notFound);

/* ---------- Giao diện ---------- */
const staticOpts = {
  extensions: ['html'],
  setHeaders(res, filePath) {
    // Dev: luôn tải bản mới để sửa file là thấy ngay.
    // Production: HTML/CSS/JS/dữ liệu kiểm tra lại mỗi lần (ETag → 304 nếu không đổi); ảnh cache 1 ngày.
    const isImage = /\.(jpe?g|png|webp|gif|svg|ico)$/i.test(filePath);
    res.set('Cache-Control', env.isProd && isImage ? 'public, max-age=86400' : 'no-cache');
  },
};
app.use('/admin', express.static(ADMIN_DIR, staticOpts));
app.use(express.static(FRONTEND_DIR, staticOpts));
app.get('/admin/*', (req, res) => res.sendFile(path.join(ADMIN_DIR, 'index.html')));

app.use(notFound);
app.use(errorHandler);

const server = app.listen(env.port, () => {
  console.log(`✔ Server chạy tại http://localhost:${env.port}  [dữ liệu: ${env.dataSource}]`);
  console.log(`  • Trang CV:    http://localhost:${env.port}/`);
  console.log(`  • Trang admin: http://localhost:${env.port}/admin${env.useSupabase ? '' : '  (đang tắt — đặt DATA_SOURCE=supabase để bật)'}`);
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
