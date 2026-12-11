/* Đã đăng nhập trang /admin chưa? (cùng tên miền nên đọc được phiên đăng nhập)
 * Khi chạy `npm run dev` thì luôn cho qua để tiện xem CV lúc sửa giao diện. */
import { api } from './api.js';

export async function isAdmin() {
  if (import.meta.env.DEV) return true;
  const token = localStorage.getItem('cv_admin_token');
  if (!token) return false;
  try {
    await api('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
    return true;
  } catch {
    return false;
  }
}
