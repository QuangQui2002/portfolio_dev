/* =====================================================================
 *  ROUTER — toàn bộ đường dẫn của website
 *
 *    /                  Trang chủ
 *    /about             → cuộn tới Giới thiệu
 *    /experience        → cuộn tới Học vấn & Kinh nghiệm
 *    /skills            → cuộn tới Kỹ năng
 *    /projects          → cuộn tới Dự án
 *    /projects/:slug    Chi tiết 1 dự án (mở trên nền phần Dự án), vd /projects/passbee
 *    /contact           → cuộn tới Liên hệ
 *    /cv                Xem trước & xuất CV PDF
 *    (còn lại)          Trang 404
 * ===================================================================== */
import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '@/views/HomeView.vue';
import { SECTIONS } from './sections.js';

const routes = [
  ...SECTIONS.map((s) => ({
    path: s.path,
    name: s.id,
    component: HomeView,
    meta: { section: s.id, title: s.id === 'home' ? '' : s.label },
  })),
  {
    path: '/projects/:slug',
    name: 'project',
    component: HomeView,
    meta: { section: 'projects', modal: 'project' },
  },
  {
    path: '/cv',
    name: 'cv',
    component: HomeView,
    meta: { modal: 'cv', title: 'Xem & xuất CV' },
  },
  // Link cũ của bản HTML thuần
  { path: '/index.html', redirect: '/' },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: 'Không tìm thấy trang' },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  // Việc cuộn do HomeView tự xử lý (cuộn tới đúng phần, không nhảy khi mở/đóng popup)
  scrollBehavior: () => false,
});

// Link dạng cũ /#projects, /#cv → đường dẫn mới
router.beforeEach((to) => {
  const id = to.hash.slice(1);
  if (to.path === '/' && id) {
    if (id === 'cv') return { path: '/cv', hash: '' };
    if (id === 'journey') return { path: '/experience', hash: '' };
    const s = SECTIONS.find((x) => x.id === id);
    if (s) return { path: s.path, hash: '' };
  }
});

export default router;
