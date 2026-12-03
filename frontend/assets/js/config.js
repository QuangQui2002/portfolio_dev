/* =====================================================================
 *  Cấu hình kết nối API
 *  - Để trống apiBase khi frontend được phục vụ bởi chính backend (Render).
 *  - Nếu đặt frontend ở domain khác (vd GitHub Pages), điền URL backend:
 *      apiBase: 'https://ten-app.onrender.com'
 *    và khai báo domain frontend trong biến CORS_ORIGINS của backend.
 * ===================================================================== */
window.APP_CONFIG = {
  apiBase: '',
  apiTimeoutMs: 8000,
};
