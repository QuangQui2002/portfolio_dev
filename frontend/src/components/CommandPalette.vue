<script setup>
/* =====================================================================
 *  Bảng lệnh kiểu terminal: Ctrl+K (⌘K trên Mac) hoặc phím "/"
 *  Gõ để tìm trang, dự án, bài viết, thao tác nhanh; ↑↓ chọn, Enter mở, Esc đóng.
 * ===================================================================== */
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { ui, state, cv, projects, profile, toast, zaloUrl } from '@/store.js';
import { SECTIONS, PAGES } from '@/router/sections.js';
import { useGoTo } from '@/composables/useSections.js';
import { t, toggleLocale } from '@/i18n/index.js';

const router = useRouter();
const goTo = useGoTo();
const query = ref('');
const active = ref(0);
const input = ref(null);
const listEl = ref(null);
const postList = ref([]); // bài viết dạng file + bài đăng từ trang quản trị

const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();

const items = computed(() => {
  const nav = [
    ...SECTIONS.map((s) => ({ group: 'sections', icon: 'fa-solid fa-hashtag', label: t(s.label), hint: s.path, run: () => goTo(s.path) })),
    ...PAGES.map((p) => ({ group: 'sections', icon: p.icon, label: t(p.label), hint: p.path, run: () => router.push(p.path) })),
  ];
  const proj = projects.value.map((p) => ({
    group: 'projects',
    icon: 'fa-solid fa-diagram-project',
    label: p.name,
    hint: `/projects/${p.slug}`,
    keywords: (p.tech || []).join(' '),
    run: () => router.push(`/projects/${p.slug}`),
  }));
  const posts = postList.value.map((p) => ({
    group: 'posts',
    icon: 'fa-solid fa-pen-nib',
    label: p.title,
    hint: `/blog/${p.slug}`,
    run: () => router.push(`/blog/${p.slug}`),
  }));
  const actions = [
    { icon: 'fa-solid fa-language', label: t('palette.toggleLang'), hint: 'lang', run: toggleLocale },
    {
      icon: 'fa-solid fa-copy',
      label: t('palette.copyEmail'),
      hint: profile.value.email,
      run: async () => {
        await navigator.clipboard?.writeText(profile.value.email);
        toast(t('palette.copied'));
      },
    },
    zaloUrl.value && { icon: 'fa-solid fa-comment-dots', label: t('contact.zalo'), hint: 'zalo', run: () => window.open(zaloUrl.value, '_blank', 'noopener') },
    { icon: 'fa-brands fa-github', label: t('palette.openGithub'), hint: `@${cv.value.github.username}`, run: () => window.open(`https://github.com/${cv.value.github.username}`, '_blank', 'noopener') },
    state.features.chat && { icon: 'fa-solid fa-robot', label: t('palette.chat'), hint: 'ai', run: () => (ui.chat = true) },
  ]
    .filter(Boolean)
    .map((a) => ({ group: 'actions', ...a }));
  return [...nav, ...proj, ...posts, ...actions];
});

const results = computed(() => {
  const q = norm(query.value.trim());
  if (!q) return items.value;
  return items.value.filter((it) => norm(`${it.label} ${it.hint} ${it.keywords || ''}`).includes(q));
});

const grouped = computed(() => {
  const order = ['sections', 'projects', 'posts', 'actions'];
  return order
    .map((g) => ({ g, list: results.value.filter((r) => r.group === g) }))
    .filter((x) => x.list.length);
});
const flat = computed(() => grouped.value.flatMap((x) => x.list));

watch(query, () => (active.value = 0));
watch(
  () => ui.palette,
  async (open) => {
    document.body.classList.toggle('no-scroll', open);
    if (open) {
      query.value = '';
      active.value = 0;
      if (cv.value.show?.blog) {
        import('@/lib/blog.js').then((m) => m.listPosts(state.features.posts)).then((list) => (postList.value = list));
      }
      await nextTick();
      input.value?.focus();
    }
  }
);

function run(it) {
  ui.palette = false;
  it.run();
}

async function move(d) {
  const n = flat.value.length;
  if (!n) return;
  active.value = (active.value + d + n) % n;
  await nextTick();
  listEl.value?.querySelector('.pal-item.active')?.scrollIntoView({ block: 'nearest' });
}

function onKeydown(e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    ui.palette = !ui.palette;
    return;
  }
  const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
  if (e.key === '/' && !ui.palette && !typing) {
    e.preventDefault();
    ui.palette = true;
  }
}
onMounted(() => document.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown));
</script>

<template>
  <Teleport to="body">
    <div v-if="ui.palette" class="palette-wrap" @click.self="ui.palette = false">
      <div class="palette" role="dialog" aria-modal="true" :aria-label="t('nav.search')">
        <div class="pal-input">
          <span class="mono prompt">&gt;</span>
          <input
            ref="input"
            v-model="query"
            :placeholder="t('palette.placeholder')"
            spellcheck="false"
            autocomplete="off"
            @keydown.down.prevent="move(1)"
            @keydown.up.prevent="move(-1)"
            @keydown.enter.prevent="flat[active] && run(flat[active])"
            @keydown.esc.prevent="ui.palette = false"
          />
          <kbd>Esc</kbd>
        </div>
        <div ref="listEl" class="pal-list">
          <p v-if="!flat.length" class="pal-empty">{{ t('palette.empty') }}</p>
          <template v-for="grp in grouped" :key="grp.g">
            <div class="pal-group mono">{{ t(`palette.${grp.g}`) }}</div>
            <button
              v-for="it in grp.list"
              :key="it.group + it.hint + it.label"
              class="pal-item"
              :class="{ active: flat[active] === it }"
              @mouseenter="active = flat.indexOf(it)"
              @click="run(it)"
            >
              <i :class="it.icon"></i>
              <span class="pal-label">{{ it.label }}</span>
              <span class="pal-hint mono">{{ it.hint }}</span>
            </button>
          </template>
        </div>
        <div class="pal-foot mono">
          <span><kbd>↑</kbd><kbd>↓</kbd> {{ t('palette.hintNav') }}</span>
          <span><kbd>Enter</kbd> {{ t('palette.hintOpen') }}</span>
          <span><kbd>Esc</kbd> {{ t('palette.hintClose') }}</span>
        </div>
      </div>
    </div>
  </Teleport>
</template>
