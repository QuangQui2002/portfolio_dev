/* =====================================================================
 *  Đọc & kiểm tra biến môi trường
 *
 *  DATA_SOURCE=static    (mặc định) dữ liệu tĩnh frontend/data/cv-data.js,
 *                        không cần Supabase, trang /admin tắt
 *  DATA_SOURCE=supabase  dữ liệu trên Supabase + bật trang /admin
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
};

function requireVars(names, why) {
  const missing = names.filter((k) => !process.env[k]);
  if (missing.length) {
    console.error(`✖ ${why}: thiếu biến môi trường ${missing.join(', ')} — xem backend/.env.example`);
    process.exit(1);
  }
}

/** Gọi trước khi dùng Supabase (server ở chế độ supabase, hoặc script seed) */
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
