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

// Phần chỉ có trong file tĩnh (không lưu trên Supabase)
const API_KEYS = ['profile', 'careerStart', 'github', 'experience', 'education', 'skills', 'projects'];

export const state = reactive({
  data: staticData, // dữ liệu gốc (tiếng Việt); bị thay bởi dữ liệu backend nếu có
  source: 'static', // 'static' | 'api'
  hasBackend: false, // có server Express (Render) hay chỉ là web tĩnh (Vercel)
  features: { contact: false, analytics: false, posts: false, chat: false, guestbook: false, github: false },
  ready: false, // đã thử tải dữ liệu xong
  booted: false, // màn hình khởi động đã chạy xong
});

/** Hỏi backend: tính năng nào đang bật + dữ liệu CV (chế độ Supabase) */
export async function loadData() {
  try {
    const cfg = await api('/config', {}, 5000);
    state.hasBackend = true;
    Object.assign(state.features, cfg.features || {});
    if (cfg.dataSource === 'supabase') {
      const data = await api('/cv');
      if (data?.profile?.name) {
        state.data = { ...staticData, ...data };
        state.source = 'api';
      }
    }
  } catch (err) {
    if (err.message !== 'NO_API') console.info('[cv] Không kết nối được backend, dùng dữ liệu tĩnh.', err.message);
  } finally {
    state.ready = true;
  }
}

/** Dữ liệu theo ngôn ngữ đang chọn */
export const cv = computed(() => {
  if (locale.value !== 'en') return state.data;
  // Dữ liệu từ Supabase chưa có bản dịch → chỉ dịch phần tĩnh (dịch vụ, /uses, /now…)
  const patch = state.source === 'api' ? Object.fromEntries(Object.entries(enData).filter(([k]) => !API_KEYS.includes(k))) : enData;
  return overlay(state.data, patch);
});

export const profile = computed(() => cv.value.profile);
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
