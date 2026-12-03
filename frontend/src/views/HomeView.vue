<script setup>
/* =====================================================================
 *  Trang chủ: tất cả các phần nằm trên 1 trang.
 *  Đổi route → cuộn tới đúng phần; /projects/:slug và /cv mở popup trên nền trang.
 * ===================================================================== */
import { watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { findProject, toast } from '@/store.js';
import { scrollToSection, takeSpyFlag, useScrollSpy } from '@/composables/useSections.js';
import HeroSection from '@/components/sections/HeroSection.vue';
import AboutSection from '@/components/sections/AboutSection.vue';
import ExperienceSection from '@/components/sections/ExperienceSection.vue';
import SkillsSection from '@/components/sections/SkillsSection.vue';
import ProjectsSection from '@/components/sections/ProjectsSection.vue';
import ContactSection from '@/components/sections/ContactSection.vue';
import ProjectModal from '@/components/ProjectModal.vue';
import CvModal from '@/components/CvModal.vue';

const route = useRoute();
const router = useRouter();
useScrollSpy();

let prevMeta = null;
let initialPending = false; // lần mở đầu bị chuyển hướng → route kế tiếp vẫn tính là "mở lần đầu"

function onRouteChange(initial) {
  const meta = route.meta;
  const fromSpy = takeSpyFlag();
  initial = initial || initialPending;
  initialPending = false;

  // Link dự án không tồn tại → về danh sách dự án
  if (route.name === 'project' && !findProject(route.params.slug)) {
    toast('Không tìm thấy dự án này.');
    initialPending = initial;
    router.replace('/projects');
    return;
  }

  if (initial) {
    // Mở trang lần đầu: nhảy thẳng tới phần cần xem (không cuộn mượt)
    if (meta.section && meta.section !== 'home') scrollToSection(meta.section, false);
  } else if (!fromSpy && !meta.modal && !prevMeta?.modal) {
    // Bấm menu / nút quay lại → cuộn mượt tới phần đó
    scrollToSection(meta.section || 'home');
  }
  // Mở hoặc đóng popup: giữ nguyên vị trí đang xem
  prevMeta = meta;
}

onMounted(async () => {
  await nextTick();
  onRouteChange(true);
});
watch(() => route.fullPath, () => onRouteChange(false));

// Khoá cuộn trang khi đang mở popup
watch(
  () => !!route.meta.modal,
  (open) => document.body.classList.toggle('no-scroll', open),
  { immediate: true }
);
onBeforeUnmount(() => document.body.classList.remove('no-scroll'));
</script>

<template>
  <main>
    <HeroSection />
    <AboutSection />
    <ExperienceSection />
    <SkillsSection />
    <ProjectsSection />
    <ContactSection />
  </main>
  <ProjectModal />
  <CvModal />
</template>
