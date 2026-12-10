/* =====================================================================
 *  Các phần của trang chủ. Mỗi phần có URL riêng nhưng vẫn nằm trên 1 trang:
 *  vào /skills → trang tự cuộn tới phần Kỹ năng; cuộn tới đâu, URL đổi theo đó.
 *  label là khoá chữ trong src/i18n/messages.js
 * ===================================================================== */
export const SECTIONS = [
  { id: 'home', path: '/', label: 'nav.home' },
  { id: 'about', path: '/about', label: 'nav.about' },
  { id: 'experience', path: '/experience', label: 'nav.experience' },
  { id: 'skills', path: '/skills', label: 'nav.skills' },
  { id: 'projects', path: '/projects', label: 'nav.projects' },
  { id: 'services', path: '/services', label: 'nav.services' },
  { id: 'contact', path: '/contact', label: 'nav.contact' },
];

/** Các trang riêng (không nằm trong trang chủ) */
export const PAGES = [
  { id: 'blog', path: '/blog', label: 'nav.blog', icon: 'fa-solid fa-pen-nib' },
  { id: 'uses', path: '/uses', label: 'nav.uses', icon: 'fa-solid fa-toolbox' },
  { id: 'now', path: '/now', label: 'nav.now', icon: 'fa-solid fa-person-running' },
  { id: 'guestbook', path: '/guestbook', label: 'nav.guestbook', icon: 'fa-solid fa-book-open' },
];

export const sectionById = (id) => SECTIONS.find((s) => s.id === id);
