/* =====================================================================
 *  Trạng thái dùng chung toàn app (không cần Pinia cho quy mô này)
 * ===================================================================== */
import { reactive, computed, watch } from 'vue';
import staticData from '@/data/cv-data.js';
import { api } from '@/lib/api.js';
import { avatarUrl, avatarPlaceholder, projectImages } from '@/lib/images.js';

export const state = reactive({
  data: staticData, // bị thay bằng dữ liệu từ backend nếu có (chế độ Supabase)
  source: 'static', // 'static' | 'api'
  ready: false, // đã thử tải dữ liệu xong
  booted: false, // màn hình khởi động đã chạy xong
});

/** Thử lấy dữ liệu từ backend; không có backend → giữ dữ liệu tĩnh */
export async function loadData() {
  try {
    const data = await api('/cv');
    if (data?.profile?.name) {
      state.data = data;
      state.source = 'api';
    }
  } catch (err) {
    if (err.message !== 'NO_API') console.info('[cv] Không lấy được dữ liệu từ API, dùng dữ liệu tĩnh.', err.message);
  } finally {
    state.ready = true;
  }
}

export const profile = computed(() => state.data.profile);
export const avatar = computed(() => avatarUrl(state.data.profile));
export const avatarOrPlaceholder = computed(() => avatar.value || avatarPlaceholder(state.data.profile.name));

/** Dự án kèm slug (dùng cho link /projects/:slug) và ảnh */
export const projects = computed(() =>
  state.data.projects.map((p) => ({ ...p, slug: p.slug || p.folder, media: projectImages(p) }))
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
