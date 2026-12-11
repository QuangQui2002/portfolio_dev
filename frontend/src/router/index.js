/* =====================================================================
 *  ROUTER — toàn bộ đường dẫn của website
 *
 *  Trang chủ (1 trang cuộn liền mạch, mỗi phần có URL riêng):
 *    /  /about  /skills  /projects  /services  /contact
 *    /cv                Xem trước & xuất CV PDF — chỉ mở được khi đã đăng nhập /admin
 *
 *  Trang riêng:
 *    /projects/:slug    Case study 1 dự án, vd /projects/passbee
 *    /blog /blog/:slug /experience /uses /now /guestbook   đang ẩn, bật lại ở `show` trong src/data/cv-data.js
 *    (còn lại)          Trang 404
 * ===================================================================== */
import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '@/views/HomeView.vue';
import data from '@/data/cv-data.js';
import { SECTIONS, PAGES } from './sections.js';
import { isAdmin } from '@/lib/admin.js';

const page = (meta) => ({ page: true, ...meta });
const EXTRA_PAGES = {
  blog: () => import('@/views/BlogListView.vue'),
  uses: () => import('@/views/UsesView.vue'),
  now: () => import('@/views/NowView.vue'),
  guestbook: () => import('@/views/GuestbookView.vue'),
};

const routes = [
  ...SECTIONS.map((s) => ({
    path: s.path,
    name: s.id,
    component: HomeView,
    meta: { section: s.id, title: s.id === 'home' ? '' : s.label },
  })),
  {
    path: '/cv',
    name: 'cv',
    component: HomeView,
    meta: { modal: 'cv', title: 'nav.cv' },
    // Người ngoài mở /cv sẽ thấy trang 404
    beforeEnter: async () => (await isAdmin()) || { name: 'not-found', params: { pathMatch: ['cv'] } },
  },

  { path: '/projects/:slug', name: 'project', component: () => import('@/views/ProjectView.vue'), meta: page() },
  ...(data.show?.blog ? [{ path: '/blog/:slug', name: 'post', component: () => import('@/views/BlogPostView.vue'), meta: page() }] : []),
  ...PAGES.map((p) => ({ path: p.path, name: p.id, component: EXTRA_PAGES[p.id], meta: page({ title: p.label }) })),

  // Phần kinh nghiệm đang ẩn → link cũ dẫn về Giới thiệu
  ...(data.show?.experience ? [] : [{ path: '/experience', redirect: '/about' }]),
  // Link cũ của bản HTML thuần
  { path: '/index.html', redirect: '/' },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: page({ title: 'notFound.text' }),
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  // Trang chủ tự cuộn tới đúng phần (HomeView); trang riêng thì lên đầu trang / về vị trí cũ khi bấm Back
  scrollBehavior: (to, from, saved) => (to.meta.page ? saved || { top: 0 } : false),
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
