<script setup>
/* =====================================================================
 *  Trang case study 1 dự án: /projects/:slug
 *  Mục nào chưa có dữ liệu (role, problem, results…) thì tự ẩn.
 * ===================================================================== */
import { computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { cv, projects, findProject, toast } from '@/store.js';
import { placeholder } from '@/lib/images.js';
import { LANG_COLORS } from '@/lib/lang-colors.js';
import { t } from '@/i18n/index.js';
import ProjectGallery from '@/components/ProjectGallery.vue';
import TechLogo from '@/components/TechLogo.vue';

const route = useRoute();
const router = useRouter();

const project = computed(() => findProject(route.params.slug));
const showGithub = computed(() => !!(cv.value.show?.projectGithub && project.value?.github));
const images = computed(() => {
  const p = project.value;
  if (!p) return [];
  return p.media.images.length ? p.media.images : [placeholder(p.name, p.language)];
});

// Link sai → về danh sách dự án
watch(
  project,
  (p) => {
    if (!p) {
      toast(t('project.notFound'));
      router.replace('/projects');
    }
  },
  { immediate: true }
);

const meta = computed(() =>
  [
    { key: 'role', icon: 'fa-solid fa-user-gear', value: project.value?.role },
    { key: 'duration', icon: 'fa-regular fa-calendar', value: project.value?.duration },
    { key: 'team', icon: 'fa-solid fa-people-group', value: project.value?.team },
  ].filter((m) => m.value)
);

// Tách "Khó khăn — Cách giải quyết"
const challenges = computed(() =>
  (project.value?.challenges || []).map((c) => {
    const [title, ...rest] = c.split(/\s+[—–-]\s+/);
    return { title, text: rest.join(' — ') };
  })
);

const neighbours = computed(() => {
  const list = projects.value;
  const i = list.findIndex((p) => p.slug === route.params.slug);
  if (i < 0 || list.length < 2) return {};
  return { prev: list[(i - 1 + list.length) % list.length], next: list[(i + 1) % list.length] };
});
</script>

<template>
  <main v-if="project" class="page project-page">
    <header class="page-hero">
      <div class="container">
        <RouterLink to="/projects" class="page-back"><i class="fa-solid fa-arrow-left"></i> {{ t('project.back') }}</RouterLink>
        <span class="project-lang" :style="{ '--lang': LANG_COLORS[project.language] || '#7dd3fc' }">{{ project.language }}</span>
        <h1 class="page-title">{{ project.name }}</h1>
        <p class="page-lead">{{ project.description }}</p>
        <div v-if="meta.length" class="case-meta">
          <span v-for="m in meta" :key="m.key"><i :class="m.icon"></i><small>{{ t(`project.${m.key}`) }}</small>{{ m.value }}</span>
        </div>
        <div v-if="showGithub || project.demo" class="case-actions">
          <a v-if="showGithub" class="btn btn-ghost btn-sm" :href="project.github" target="_blank" rel="noopener">
            <i class="fa-brands fa-github"></i> {{ t('project.source') }}
          </a>
          <a v-if="project.demo" class="btn btn-primary btn-sm" :href="project.demo" target="_blank" rel="noopener">
            <i class="fa-solid fa-rocket"></i> {{ t('project.demo') }}
          </a>
        </div>
      </div>
    </header>

    <div class="container">
      <ProjectGallery :images="images" :name="project.name" />

      <div class="case-grid">
        <article class="case-body">
          <section v-if="project.problem" class="case-block">
            <h2><i class="fa-solid fa-circle-question"></i> {{ t('project.problem') }}</h2>
            <p>{{ project.problem }}</p>
          </section>
          <section v-if="project.solution" class="case-block">
            <h2><i class="fa-solid fa-sitemap"></i> {{ t('project.solution') }}</h2>
            <p>{{ project.solution }}</p>
          </section>
          <section v-if="project.highlights?.length" class="case-block">
            <h2><i class="fa-solid fa-star"></i> {{ t('project.features') }}</h2>
            <ul class="case-list">
              <li v-for="(h, i) in project.highlights" :key="i">{{ h }}</li>
            </ul>
          </section>
          <section v-if="challenges.length" class="case-block">
            <h2><i class="fa-solid fa-mountain"></i> {{ t('project.challenges') }}</h2>
            <div class="challenge" v-for="(c, i) in challenges" :key="i">
              <b>{{ c.title }}</b>
              <p v-if="c.text">{{ c.text }}</p>
            </div>
          </section>
          <section v-if="project.results?.length" class="case-block">
            <h2><i class="fa-solid fa-chart-line"></i> {{ t('project.results') }}</h2>
            <ul class="case-list check">
              <li v-for="(r, i) in project.results" :key="i">{{ r }}</li>
            </ul>
          </section>
          <section v-if="project.lessons?.length" class="case-block">
            <h2><i class="fa-solid fa-lightbulb"></i> {{ t('project.lessons') }}</h2>
            <ul class="case-list">
              <li v-for="(l, i) in project.lessons" :key="i">{{ l }}</li>
            </ul>
          </section>
        </article>

        <aside class="case-side">
          <div class="card case-card">
            <h3>{{ t('project.stack') }}</h3>
            <div class="tags"><span v-for="(tg, i) in project.tech" :key="i" class="tag tag-tech"><TechLogo :name="tg" />{{ tg }}</span></div>
          </div>
          <div class="card case-card case-cta">
            <h3>{{ t('project.ctaTitle') }}</h3>
            <p>{{ t('project.ctaText') }}</p>
            <RouterLink to="/contact" class="btn btn-primary btn-sm"><i class="fa-solid fa-file-invoice-dollar"></i> {{ t('project.ctaBtn') }}</RouterLink>
          </div>
        </aside>
      </div>

      <nav v-if="neighbours.prev" class="case-nav">
        <RouterLink :to="`/projects/${neighbours.prev.slug}`" class="card">
          <small><i class="fa-solid fa-arrow-left"></i> {{ t('project.prev') }}</small><b>{{ neighbours.prev.name }}</b>
        </RouterLink>
        <RouterLink :to="`/projects/${neighbours.next.slug}`" class="card next">
          <small>{{ t('project.next') }} <i class="fa-solid fa-arrow-right"></i></small><b>{{ neighbours.next.name }}</b>
        </RouterLink>
      </nav>
    </div>
  </main>
</template>
