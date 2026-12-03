/* Vị trí cuộn trang dùng chung (1 listener cho cả app) */
import { ref } from 'vue';

export const scrollY = ref(0);
let started = false;

export function useScrollY() {
  if (!started) {
    started = true;
    let ticking = false;
    const update = () => {
      scrollY.value = window.scrollY;
      ticking = false;
    };
    addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }
  return scrollY;
}
