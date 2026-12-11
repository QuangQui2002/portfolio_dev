/* =====================================================================
 *  Đọc & kiểm tra biến môi trường
 *
 *  Nội dung CV luôn lấy từ frontend/src/data/cv-data.js ở cả 2 chế độ.
 *  DATA_SOURCE=static    (mặc định) không cần Supabase, trang /admin tắt
 *  DATA_SOURCE=supabase  bật /admin: tin nhắn, thống kê (thêm blog, sổ lưu bút nếu bật ở `show` trong cv-data.js)
 * ===================================================================== */
const MODES = ['static', 'supabase'];
const dataSource = (process.env.DATA_SOURCE || 'static').trim().toLowerCase();
if (!MODES.includes(dataSource)) {
  console.error(`✖ DATA_SOURCE="${process.env.DATA_SOURCE}" không hợp lệ — chỉ nhận: ${MODES.join(' | ')}`);
  process.exit(1);
}

const isProd = process.env.NODE_ENV === 'production';

export const env = {
  port: Number(process.env.PORT) || 3000,
  isProd,
  dataSource,
  useSupabase: dataSource === 'supabase',
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  bucket: process.env.SUPABASE_BUCKET || 'portfolio',
  adminUsername: process.env.ADMIN_USERNAME || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigins: (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),

  // Địa chỉ website (dùng cho link tuyệt đối, đăng nhập GitHub). Render tự cấp RENDER_EXTERNAL_URL.
  siteUrl: (process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/$/, ''),

  /* ---------- Thông báo khi có tin nhắn / yêu cầu báo giá ---------- */
  telegramToken: process.env.TELEGRAM_BOT_TOKEN || '',
  telegramChatId: process.env.TELEGRAM_CHAT_ID || '',
  resendKey: process.env.RESEND_API_KEY || '',
  contactTo: process.env.CONTACT_TO_EMAIL || '',
  contactFrom: process.env.CONTACT_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>',

  /* ---------- Chatbot "Hỏi về tôi" (Claude API) ---------- */
  // Bật khi có ANTHROPIC_API_KEY (Render) hoặc CHAT_ENABLED=true (máy đã `ant auth login`)
  chatEnabled: !!process.env.ANTHROPIC_API_KEY || process.env.CHAT_ENABLED === 'true',

  /* ---------- Sổ lưu bút: đăng nhập bằng GitHub OAuth App ---------- */
  githubClientId: process.env.GITHUB_CLIENT_ID || '',
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET || '',
};

/** Các tính năng đang bật (frontend đọc qua GET /api/config) */
export const features = {
  get notify() {
    return !!(env.telegramToken && env.telegramChatId) || !!(env.resendKey && env.contactTo);
  },
  get contact() {
    return env.useSupabase || this.notify;
  },
  get analytics() {
    return env.useSupabase;
  },
  get posts() {
    return env.useSupabase;
  },
  get chat() {
    return env.chatEnabled;
  },
  get guestbook() {
    return env.useSupabase && !!(env.githubClientId && env.githubClientSecret && env.jwtSecret);
  },
};

function requireVars(names, why) {
  const missing = names.filter((k) => !process.env[k]);
  if (missing.length) {
    console.error(`✖ ${why}: thiếu biến môi trường ${missing.join(', ')} — xem backend/.env.example`);
    process.exit(1);
  }
}

/** Gọi trước khi dùng Supabase */
export function assertSupabaseEnv() {
  requireVars(['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'], 'Kết nối Supabase');
}

/** Gọi trước khi bật trang /admin */
export function assertAdminEnv() {
  requireVars(['ADMIN_USERNAME', 'ADMIN_PASSWORD', 'JWT_SECRET'], 'Trang quản trị');
  if (isProd && env.jwtSecret.length < 32) {
    console.error('✖ JWT_SECRET quá ngắn (cần ≥ 32 ký tự) khi chạy production.');
    process.exit(1);
  }
  if (isProd && env.adminPassword.length < 10) {
    console.error('✖ ADMIN_PASSWORD quá ngắn (cần ≥ 10 ký tự) khi chạy production.');
    process.exit(1);
  }
}
