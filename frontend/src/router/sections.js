/* =====================================================================
 *  Các phần của trang chủ. Mỗi phần có URL riêng nhưng vẫn nằm trên 1 trang:
 *  vào /skills → trang tự cuộn tới phần Kỹ năng; cuộn tới đâu, URL đổi theo đó.
 * ===================================================================== */
export const SECTIONS = [
  { id: 'home', path: '/', label: 'Trang chủ' },
  { id: 'about', path: '/about', label: 'Giới thiệu' },
  { id: 'experience', path: '/experience', label: 'Học vấn & Kinh nghiệm' },
  { id: 'skills', path: '/skills', label: 'Kỹ năng' },
  { id: 'projects', path: '/projects', label: 'Dự án' },
  { id: 'contact', path: '/contact', label: 'Liên hệ' },
];

export const sectionById = (id) => SECTIONS.find((s) => s.id === id);
