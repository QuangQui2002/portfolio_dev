/* =====================================================================
 *  Giữ server không "ngủ" trên Render gói Free
 *  (Render tắt server sau 15 phút không có ai truy cập từ bên ngoài).
 *
 *  Cứ 13 phút server tự gọi GET /api/ping qua địa chỉ công khai của chính nó.
 *  Phải đi qua địa chỉ công khai thì Render mới tính là có truy cập.
 *  Chỉ chạy trên Render. Tắt bằng biến môi trường KEEP_ALIVE=false.
 * ===================================================================== */
const EVERY_MS = 13 * 60 * 1000;

export async function ping(url) {
  try {
    const res = await fetch(`${url}/api/ping`, { signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return true;
  } catch (err) {
    console.warn('[keep-alive] ping thất bại:', err.message);
    return false;
  }
}

/** @returns {NodeJS.Timeout|null} null nếu không cần chạy */
export function startKeepAlive(env = process.env, everyMs = EVERY_MS) {
  const url = (env.RENDER_EXTERNAL_URL || '').replace(/\/$/, ''); // Render tự cấp biến này
  if (!url || env.KEEP_ALIVE === 'false') return null;
  console.log(`  • Keep-alive: tự ping ${url}/api/ping mỗi ${Math.round(everyMs / 60000)} phút`);
  return setInterval(() => ping(url), everyMs);
}
