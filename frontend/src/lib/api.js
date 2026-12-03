/* =====================================================================
 *  Gọi backend. Không có backend (Vercel, `npm run dev`) → ném lỗi NO_API
 *  để nơi gọi dùng dữ liệu tĩnh trong src/data/cv-data.js.
 *  Backend ở domain khác: đặt VITE_API_BASE=https://api.ten-mien.com lúc build.
 * ===================================================================== */
const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');

export async function api(path, opts = {}, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE}/api${path}`, {
      ...opts,
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    });
    // Host tĩnh trả về index.html cho mọi đường dẫn → không phải backend
    if (!(res.headers.get('content-type') || '').includes('application/json')) throw new Error('NO_API');
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || `HTTP ${res.status}`);
    return body;
  } finally {
    clearTimeout(timer);
  }
}
