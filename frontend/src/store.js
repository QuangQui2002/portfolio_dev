/* =====================================================================
 *  Trạng thái dùng chung toàn app (không cần Pinia cho quy mô này)
 * ===================================================================== */
import { reactive, computed, watch, ref } from 'vue';
import staticData from '@/data/cv-data.js';
import enData from '@/data/cv-data.en.js';
import { api } from '@/lib/api.js';
import { overlay } from '@/lib/merge.js';
import { locale } from '@/i18n/index.js';
import { avatarUrl, avatarPlaceholder, projectImages } from '@/lib/images.js';

export const state = reactive({
  data: staticData, // nội dung CV (tiếng Việt) trong src/data/cv-data.js
  hasBackend: false, // có server Express (Render) hay chỉ là web tĩnh (Vercel)
  features: { contact: false, analytics: false, posts: false, chat: false, guestbook: false, github: false },
  ready: false, // đã hỏi backend xong
  booted: false, // màn hình khởi động đã chạy xong
});

/** Hỏi backend: tính năng nào đang bật (blog từ admin, chatbot, sổ lưu bút…) */
export async function loadData() {
  try {
    const cfg = await api('/config', {}, 5000);
    state.hasBackend = true;
    Object.assign(state.features, cfg.features || {});
  } catch (err) {
    if (err.message !== 'NO_API') console.info('[cv] Không kết nối được backend, các tính năng cần server sẽ tắt.', err.message);
  } finally {
    state.ready = true;
  }
}

/** Nội dung CV theo ngôn ngữ đang chọn */
export const cv = computed(() => (locale.value === 'en' ? overlay(state.data, enData) : state.data));

export const profile = computed(() => cv.value.profile);
export const zaloUrl = computed(() => {
  const so = String(cv.value.profile.zalo || '').replace(/\D/g, '');
  return so ? `https://zalo.me/${so}` : '';
});
export const avatar = computed(() => avatarUrl(cv.value.profile));
export const avatarOrPlaceholder = computed(() => avatar.value || avatarPlaceholder(cv.value.profile.name));

/** Dự án kèm slug (dùng cho link /projects/:slug) và ảnh */
export const projects = computed(() =>
  cv.value.projects.map((p) => ({ ...p, slug: p.slug || p.folder, media: projectImages(p) }))
);
export const findProject = (slug) => projects.value.find((p) => p.slug === slug) || null;

/** Chạy fn sau khi màn hình khởi động xong (hiệu ứng xuất hiện bắt đầu từ đây) */
export function onBooted(fn) {
  if (state.booted) return fn();
  const stop = watch(
    () => state.booted,
    (v) => {
      if (!v) return;
      stop();
      fn();
    }
  );
}

/* ---------- Toast ---------- */
export const toastState = reactive({ msg: '', show: false });
let toastTimer;
export function toast(msg) {
  toastState.msg = msg;
  toastState.show = true;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toastState.show = false), 3600);
}

/* ---------- Bảng lệnh Ctrl+K và chatbot (mở từ nhiều nơi) ---------- */
export const ui = reactive({ palette: false, chat: false });

/* ---------- Thẻ meta riêng của trang (bài viết, dự án…) ---------- */
export const pageMeta = ref(null);
