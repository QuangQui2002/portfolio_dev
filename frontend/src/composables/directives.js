/* =====================================================================
 *  Directive dùng trong template
 *    v-reveal   hiện dần khi cuộn tới (kèm đếm số cho phần tử [data-count])
 *    v-tilt     nghiêng 3D theo chuột
 * ===================================================================== */
import { onBooted } from '@/store.js';
import { countUp, finePointer, reduceMotion } from '@/lib/effects.js';

let io;
function observer() {
  io ||= new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        el.classList.add('in');
        // bỏ delay sau khi hiện xong để hover phản hồi ngay
        setTimeout(() => el.removeAttribute('data-delay'), 1400);
        el.querySelectorAll('[data-count]').forEach((n) => {
          if (n.dataset.done) return;
          n.dataset.done = 1;
          countUp(n, +n.dataset.count);
        });
        io.unobserve(el);
      }),
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  return io;
}

export const vReveal = {
  mounted(el) {
    el.classList.add('reveal');
    onBooted(() => observer().observe(el));
  },
  unmounted(el) {
    io?.unobserve(el);
  },
};

export const vTilt = {
  mounted(el, binding) {
    if (!finePointer || reduceMotion) return;
    const max = binding.value || 12;
    el.style.transition = 'transform .5s cubic-bezier(.22,1,.36,1)';
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg) translateY(-4px)`;
    });
    el.addEventListener('pointerleave', () => (el.style.transform = ''));
  },
};
