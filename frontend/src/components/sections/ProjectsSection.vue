<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { state, projects } from '@/store.js';
import { placeholder } from '@/lib/images.js';
import SectionHead from '@/components/SectionHead.vue';

const router = useRouter();

const LANG_COLORS = {
  JavaScript: '#f7df1e', TypeScript: '#3178c6', CSS: '#7c5cbf', HTML: '#e34c26', 'C#': '#3fb950',
  Dart: '#00b4ab', Vue: '#41b883', Kotlin: '#a97bff', Java: '#b07219', Python: '#3572a5', PHP: '#4f5d95',
};

/* ---------- Bộ lọc theo ngôn ngữ ---------- */
const filter = ref('*');
const filterVersion = ref(0); // đổi key → thẻ chạy lại hiệu ứng "pop"
const filters = computed(() => {
  const langs = [...new Set(projects.value.map((p) => p.language))];
  return [
    { value: '*', label: 'Tất cả', count: projects.value.length },
    ...langs.map((l) => ({ value: l, label: l, count: projects.value.filter((p) => p.language === l).length })),
  ];
});
const visible = computed(() => projects.value.filter((p) => filter.value === '*' || p.language === filter.value));

function setFilter(v) {
  if (v === filter.value) return;
  filter.value = v;
  filterVersion.value++;
}

const open = (p) => router.push(`/projects/${p.slug}`);
const fadeIn = (e) => (e.target.style.opacity = 1);
</script>

<template>
  <section id="projects" class="section">
    <div class="container">
      <SectionHead index="04" title="Dự án" code="projects" />

      <div v-reveal class="filters">
        <button
          v-for="f in filters"
          :key="f.value"
          class="filter"
          :class="{ active: filter === f.value }"
          @click="setFilter(f.value)"
        >{{ f.label }}<b>{{ f.count }}</b></button>
      </div>

      <div class="projects-grid">
        <article
          v-for="(p, i) in visible"
          :key="`${p.slug}-${filterVersion}`"
          v-reveal
          class="project-card card"
          :class="filterVersion ? 'pop in' : ''"
          :data-delay="filterVersion ? undefined : (i % 3) + 1"
          tabindex="0"
          role="link"
          :aria-label="`Xem chi tiết dự án ${p.name}`"
          @click="open(p)"
          @keydown.enter.prevent="open(p)"
          @keydown.space.prevent="open(p)"
        >
          <div class="project-thumb">
            <img
              :src="p.media.cover || placeholder(p.name, p.language)"
              :alt="p.name"
              loading="lazy"
              style="opacity: 0; transition: opacity 0.6s, transform 0.8s"
              @load="fadeIn"
            />
            <span v-if="p.media.images.length > 1" class="project-count mono">
              <i class="fa-regular fa-images"></i> {{ p.media.images.length }}
            </span>
            <div class="project-overlay"><span><i class="fa-solid fa-eye"></i> Xem chi tiết</span></div>
          </div>
          <div class="project-body">
            <span class="project-lang" :style="{ '--lang': LANG_COLORS[p.language] || '#7dd3fc' }">{{ p.language }}</span>
            <h3>{{ p.name }}</h3>
            <p>{{ p.description }}</p>
            <div class="tags"><span v-for="t in p.tech" :key="t" class="tag">{{ t }}</span></div>
            <div class="project-links">
              <a v-if="p.github" class="icon-link" :href="p.github" target="_blank" rel="noopener" aria-label="GitHub" @click.stop>
                <i class="fa-brands fa-github"></i>
              </a>
              <a v-if="p.demo" class="icon-link" :href="p.demo" target="_blank" rel="noopener" aria-label="Demo" @click.stop>
                <i class="fa-solid fa-arrow-up-right-from-square"></i>
              </a>
            </div>
          </div>
        </article>
      </div>

      <div v-reveal class="projects-more">
        <a class="btn btn-ghost" :href="`https://github.com/${state.data.github.username}?tab=repositories`" target="_blank" rel="noopener">
          <i class="fa-brands fa-github"></i> Xem tất cả repositories trên GitHub
        </a>
      </div>
    </div>
  </section>
</template>
