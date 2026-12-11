<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { cv, profile, avatar, avatarOrPlaceholder, onBooted, zaloUrl } from '@/store.js';
import { t } from '@/i18n/index.js';
import { useGoTo } from '@/composables/useSections.js';
import ZaloIcon from '@/components/ZaloIcon.vue';

const goTo = useGoTo();
const P = profile;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const socials = computed(() => [
  ...(zaloUrl.value ? [{ url: zaloUrl.value, zalo: true, label: t('contact.zalo') }] : []),
  ...P.value.links.map((l) => ({ url: l.url, icon: l.icon, label: l.label })),
  { url: `mailto:${P.value.email}`, icon: 'fa-solid fa-envelope', label: 'Email' },
]);

// Icon công nghệ xoay quanh ảnh đại diện
const orbit = ['fa-brands fa-html5', 'fa-brands fa-css3-alt', 'fa-brands fa-js', 'fa-brands fa-node-js', 'fa-solid fa-database', 'fa-brands fa-git-alt', 'fa-brands fa-github'].map(
  (icon, i, arr) => {
    const a = (i / arr.length) * Math.PI * 2;
    return { icon, left: `${50 + Math.cos(a) * 50}%`, top: `${50 + Math.sin(a) * 50}%` };
  }
);

// Ảnh khác domain (Supabase) tải ở chế độ CORS để dùng lại khi xuất PDF
const crossOrigin = computed(() => (/^https?:/.test(avatar.value || '') && !avatar.value.startsWith(location.origin) ? 'anonymous' : undefined));

/* ---------- Thẻ code "developer.js" gõ từng dòng ---------- */
const codeLines = computed(() => {
  const p = P.value;
  const ai = (cv.value.skills.find((s) => /^ai\b/i.test(s.group)) || {}).items || [];
  const str = (t) => `<span class="tok-s">"${esc(t)}"</span>`;
  return [
    `<span class="tok-k">const</span> <span class="tok-v">${esc(p.shortName.toLowerCase())}</span> <span class="tok-p">=</span> {`,
    `  role: ${str(p.title)},`,
    `  focus: ${str(p.orientation)},`,
    `  stack: [${['Node.js', 'Express', 'MySQL'].map(str).join(', ')}],`,
    ...(cv.value.show?.location ? [`  location: ${str(p.location)},`] : []),
    ...(ai.length ? [`  agents: [${ai.slice(0, 3).map(str).join(', ')}],`] : []),
    `  coffee: <span class="tok-b">Infinity</span>,`,
    `  openToWork: <span class="tok-b">true</span>`,
    `};`,
  ];
});
const shownLines = ref(0);
const codeHtml = computed(() => codeLines.value.slice(0, shownLines.value).join('\n'));

/* ---------- Dòng chữ tự gõ ---------- */
const typed = ref('');
const glitching = ref(false);
const timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

function typeRoles() {
  let r = 0, c = 0, deleting = false;
  (function tick() {
    const roles = P.value.roles; // đổi ngôn ngữ giữa chừng vẫn chạy đúng
    r %= roles.length;
    const word = roles[r];
    typed.value = word.slice(0, c);
    if (!deleting && c < word.length) { c++; return later(tick, 70); }
    if (!deleting) { deleting = true; return later(tick, 1700); }
    if (c > 0) { c--; return later(tick, 35); }
    deleting = false;
    r = (r + 1) % roles.length;
    later(tick, 300);
  })();
}

onMounted(() => {
  codeLines.value.forEach((_, i) => later(() => (shownLines.value = i + 1), 900 + i * 160));
  onBooted(() => {
    typeRoles();
    later(() => {
      glitching.value = true;
      later(() => (glitching.value = false), 950);
    }, 700);
  });
});
onBeforeUnmount(() => timers.forEach(clearTimeout));
</script>

<template>
  <section id="home" class="hero">
    <div class="container hero-inner">
      <div class="hero-text">
        <div v-reveal class="hero-tag"><span class="dot"></span><code>&lt;hello world /&gt;</code> {{ t('hero.tag') }}</div>
        <h1 v-reveal class="hero-name" data-delay="1">
          <span class="hi">{{ t('hero.hi') }}</span>
          <span class="glitch" :class="{ glitching }" :data-text="P.name">{{ P.name }}</span>
        </h1>
        <div v-reveal class="hero-role" data-delay="2">
          <span class="mono prompt">&gt;</span>
          <span>{{ typed }}</span><span class="caret">_</span>
        </div>
        <p v-reveal class="hero-intro" data-delay="3">{{ P.intro }}</p>
        <div v-reveal class="hero-cta" data-delay="4">
          <a class="btn btn-primary" href="/projects" @click.prevent="goTo('/projects')"><i class="fa-solid fa-code"></i> {{ t('hero.viewProjects') }}</a>
        </div>
        <div v-reveal class="hero-socials" data-delay="5">
          <a
            v-for="s in socials"
            :key="s.url"
            class="social"
            :href="s.url"
            target="_blank"
            rel="noopener"
            :aria-label="s.label"
            :title="s.label"
          ><ZaloIcon v-if="s.zalo" /><i v-else :class="s.icon"></i></a>
        </div>
      </div>

      <div v-reveal class="hero-visual" data-delay="2">
        <div class="avatar-orbit">
          <div class="ring ring-1"></div>
          <div class="ring ring-2"></div>
          <div v-tilt class="avatar-frame tilt">
            <img :src="avatarOrPlaceholder" :alt="t('hero.avatarAlt', { name: P.name })" :crossorigin="crossOrigin" />
            <div class="avatar-scan"></div>
          </div>
          <div class="orbit">
            <span v-for="o in orbit" :key="o.icon" class="orbit-item" :style="{ left: o.left, top: o.top }"><i :class="o.icon"></i></span>
          </div>
        </div>
        <div v-tilt class="code-card tilt">
          <div class="code-head"><span></span><span></span><span></span><em>developer.js</em></div>
          <pre class="code-body" v-html="codeHtml"></pre>
        </div>
      </div>
    </div>
    <a href="/about" class="scroll-hint" :aria-label="t('hero.scroll')" @click.prevent="goTo('/about')"><span></span></a>
  </section>
</template>
