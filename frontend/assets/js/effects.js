/* =====================================================================
 *  Visual effects: particle network, cursor glow, spotlight cards, tilt
 * ===================================================================== */
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------- Particle network background ---------- */
  function particleNetwork(canvas) {
    const ctx = canvas.getContext('2d');
    const mouse = { x: -9999, y: -9999 };
    let w, h, dpr, particles = [], raf;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = innerWidth * dpr;
      h = canvas.height = innerHeight * dpr;
      canvas.style.width = innerWidth + 'px';
      canvas.style.height = innerHeight + 'px';
      const count = Math.min(90, Math.floor((innerWidth * innerHeight) / 16000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25 * dpr,
        vy: (Math.random() - 0.5) * 0.25 * dpr,
        r: (Math.random() * 1.4 + 0.6) * dpr,
      }));
    }

    function step() {
      ctx.clearRect(0, 0, w, h);
      const maxDist = 130 * dpr;
      const mouseDist = 180 * dpr;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        // mouse attraction
        const mdx = mouse.x - p.x, mdy = mouse.y - p.y;
        const md = Math.hypot(mdx, mdy);
        if (md < mouseDist) {
          p.x += mdx * 0.004;
          p.y += mdy * 0.004;
          ctx.strokeStyle = `rgba(125, 211, 252, ${0.5 * (1 - md / mouseDist)})`;
          ctx.lineWidth = dpr;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < maxDist) {
            ctx.strokeStyle = `rgba(125, 211, 252, ${0.22 * (1 - d / maxDist)})`;
            ctx.lineWidth = dpr * 0.8;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        ctx.fillStyle = 'rgba(207, 238, 255, 0.9)';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(step);
    }

    resize();
    addEventListener('resize', resize);
    addEventListener('mousemove', (e) => { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; });
    addEventListener('mouseout', () => { mouse.x = mouse.y = -9999; });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else raf = requestAnimationFrame(step);
    });
    if (reduceMotion) { step(); cancelAnimationFrame(raf); } else step();
  }

  /* ---------- Cursor glow ---------- */
  function cursorGlow(el) {
    if (!finePointer) return;
    let x = 0, y = 0, tx = 0, ty = 0;
    addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; el.style.opacity = 1; });
    (function loop() {
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      el.style.transform = `translate(${x - 260}px, ${y - 260}px)`;
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- Spotlight border on cards + button shine ---------- */
  function spotlight() {
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest('.card');
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
      const btn = e.target.closest('.btn');
      if (btn) {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--x', `${e.clientX - r.left}px`);
        btn.style.setProperty('--y', `${e.clientY - r.top}px`);
      }
    });
  }

  /* ---------- 3D tilt ---------- */
  function tilt(el, max = 10) {
    if (!finePointer || reduceMotion) return;
    el.style.transition = 'transform .5s cubic-bezier(.22,1,.36,1)';
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg) translateY(-4px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }

  /* ---------- Count-up numbers ---------- */
  function countUp(el, to, duration = 1600) {
    const start = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 4);
    (function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      el.textContent = Math.round(to * ease(t));
      if (t < 1) requestAnimationFrame(frame);
    })(start);
  }

  window.FX = { particleNetwork, cursorGlow, spotlight, tilt, countUp, reduceMotion, finePointer };
})();
