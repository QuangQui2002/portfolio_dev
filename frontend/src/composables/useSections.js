/* =====================================================================
 *  Cuộn tới từng phần + "scroll spy": cuộn tới phần nào thì URL đổi theo phần đó
 * ===================================================================== */
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { SECTIONS } from '@/router/sections.js';

/** Phần đang hiển thị trên màn hình (để tô sáng menu) */
export const activeSection = ref('home');

let changedBySpy = false; // URL vừa đổi do người dùng tự cuộn (không cần cuộn lại)
let spyPausedUntil = 0; // đang cuộn tự động → tạm tắt spy để URL không nhảy qua từng phần

export function scrollToSection(id, smooth = true) {
  spyPausedUntil = performance.now() + (smooth ? 1100 : 150);
  activeSection.value = id;
  const behavior = smooth ? 'smooth' : 'instant';
  if (id === 'home') return window.scrollTo({ top: 0, behavior });
  document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' });
}

/** Lấy (và xoá) cờ "URL đổi do scroll spy" */
export function takeSpyFlag() {
  const v = changedBySpy;
  changedBySpy = false;
  return v;
}

/** Điều hướng tới 1 phần; bấm lại đúng phần đang ở thì vẫn cuộn tới */
export function useGoTo() {
  const router = useRouter();
  const route = useRoute();
  return (path) => {
    const s = SECTIONS.find((x) => x.path === path);
    if (route.path === path && s) scrollToSection(s.id);
    else router.push(path);
  };
}

/** Theo dõi phần đang xem và cập nhật URL (dùng trong HomeView) */
export function useScrollSpy() {
  const router = useRouter();
  const route = useRoute();
  let io;

  onMounted(async () => {
    await nextTick();
    io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          const s = SECTIONS.find((x) => x.id === en.target.id);
          if (!s) continue;
          activeSection.value = s.id;
          if (performance.now() < spyPausedUntil || route.meta.modal) continue;
          if (route.path !== s.path) {
            changedBySpy = true;
            router.replace(s.path);
          }
        }
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
  });

  onBeforeUnmount(() => io?.disconnect());
}
