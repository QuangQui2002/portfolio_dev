/* =====================================================================
 *  Các phần của trang chủ. Mỗi phần có URL riêng nhưng vẫn nằm trên 1 trang:
 *  vào /skills → trang tự cuộn tới phần Kỹ năng; cuộn tới đâu, URL đổi theo đó.
 *  label là khoá chữ trong src/i18n/messages.js; nav: false = không đưa lên thanh menu
 * ===================================================================== */
import data from '@/data/cv-data.js';

export const SECTIONS = [
  { id: 'home', path: '/', label: 'nav.home', nav: false },
  { id: 'about', path: '/about', label: 'nav.about' },
  { id: 'experience', path: '/experience', label: 'nav.experience' },
  { id: 'skills', path: '/skills', label: 'nav.skills', nav: false },
  { id: 'projects', path: '/projects', label: 'nav.projects' },
  { id: 'services', path: '/services', label: 'nav.services' },
  { id: 'contact', path: '/contact', label: 'nav.contact' },
].filter((s) => s.id !== 'experience' || data.show?.experience);

/** Số thứ tự hiện trước tiêu đề mỗi phần: 01, 02… (tự đánh lại khi ẩn bớt phần) */
export const sectionIndex = (id) => String(SECTIONS.findIndex((s) => s.id === id)).padStart(2, '0');

/** Mục menu cần tô sáng khi đang xem 1 phần: phần không có trên menu → mục ngay trước nó */
export function navSection(id) {
  let i = SECTIONS.findIndex((s) => s.id === id);
  while (i > 0 && SECTIONS[i].nav === false) i--;
  return SECTIONS[i]?.id;
}

/** Các trang riêng (không nằm trong trang chủ); trang phụ bật / tắt ở `show` trong cv-data.js */
export const PAGES = [
  { id: 'blog', path: '/blog', label: 'nav.blog', icon: 'fa-solid fa-pen-nib' },
  { id: 'uses', path: '/uses', label: 'nav.uses', icon: 'fa-solid fa-toolbox' },
  { id: 'now', path: '/now', label: 'nav.now', icon: 'fa-solid fa-person-running' },
  { id: 'guestbook', path: '/guestbook', label: 'nav.guestbook', icon: 'fa-solid fa-book-open' },
].filter((p) => data.show?.[p.id]);

export const sectionById = (id) => SECTIONS.find((s) => s.id === id);
