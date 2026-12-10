/* =====================================================================
 *  ROUTER — toàn bộ đường dẫn của website
 *
 *  Trang chủ (1 trang cuộn liền mạch, mỗi phần có URL riêng):
 *    /  /about  /experience  /skills  /projects  /services  /contact
 *    /cv                Xem trước & xuất CV PDF (popup trên trang chủ)
 *
 *  Trang riêng:
 *    /projects/:slug    Case study 1 dự án, vd /projects/passbee
 *    /blog              Danh sách bài viết
 *    /blog/:slug        1 bài viết
 *    /uses              Công cụ đang dùng
 *    /now               Đang làm gì
 *    /guestbook         Sổ lưu bút
 *    (còn lại)          Trang 404
 * ===================================================================== */
import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '@/views/HomeView.vue';
import { SECTIONS } from './sections.js';

const page = (meta) => ({ page: true, ...meta });

const routes = [
  ...SECTIONS.map((s) => ({
    path: s.path,
    name: s.id,
    component: HomeView,
    meta: { section: s.id, title: s.id === 'home' ? '' : s.label },
  })),
  { path: '/cv', name: 'cv', component: HomeView, meta: { modal: 'cv', title: 'nav.cv' } },

  { path: '/projects/:slug', name: 'project', component: () => import('@/views/ProjectView.vue'), meta: page() },
  { path: '/blog', name: 'blog', component: () => import('@/views/BlogListView.vue'), meta: page({ title: 'nav.blog' }) },
  { path: '/blog/:slug', name: 'post', component: () => import('@/views/BlogPostView.vue'), meta: page() },
  { path: '/uses', name: 'uses', component: () => import('@/views/UsesView.vue'), meta: page({ title: 'nav.uses' }) },
  { path: '/now', name: 'now', component: () => import('@/views/NowView.vue'), meta: page({ title: 'nav.now' }) },
  { path: '/guestbook', name: 'guestbook', component: () => import('@/views/GuestbookView.vue'), meta: page({ title: 'nav.guestbook' }) },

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
