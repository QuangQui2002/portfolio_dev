/* =====================================================================
 *  Thống kê truy cập: lượt xem, lượt tải / in CV, câu hỏi chatbot…
 *  Chỉ gửi khi backend bật thống kê (chế độ Supabase). Không cookie, không định danh.
 * ===================================================================== */
import { state } from '@/store.js';

const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');

export function track(type, path = location.pathname) {
  if (!state.features.analytics) return;
  const body = JSON.stringify({ type, path, ref: document.referrer || '' });
  try {
    const blob = new Blob([body], { type: 'application/json' });
    if (navigator.sendBeacon?.(`${BASE}/api/track`, blob)) return;
  } catch {
    /* dùng fetch bên dưới */
  }
  fetch(`${BASE}/api/track`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
}
