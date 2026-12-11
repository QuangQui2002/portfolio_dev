<script setup>
/* =====================================================================
 *  Trang chủ: tất cả các phần nằm trên 1 trang.
 *  Đổi route → cuộn tới đúng phần; /cv (chỉ admin) mở popup xem CV trên nền trang.
 * ===================================================================== */
import { watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import { cv } from '@/store.js';
import { scrollToSection, takeSpyFlag, useScrollSpy } from '@/composables/useSections.js';
import HeroSection from '@/components/sections/HeroSection.vue';
import AboutSection from '@/components/sections/AboutSection.vue';
import ExperienceSection from '@/components/sections/ExperienceSection.vue';
import CertificatesSection from '@/components/sections/CertificatesSection.vue';
import SkillsSection from '@/components/sections/SkillsSection.vue';
import ProjectsSection from '@/components/sections/ProjectsSection.vue';
import ServicesSection from '@/components/sections/ServicesSection.vue';
import TestimonialsSection from '@/components/sections/TestimonialsSection.vue';
import ContactSection from '@/components/sections/ContactSection.vue';
import CvModal from '@/components/CvModal.vue';

const route = useRoute();
useScrollSpy();

let prevMeta = null;

function onRouteChange(initial) {
  const meta = route.meta;
  const fromSpy = takeSpyFlag();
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
    <ExperienceSection v-if="cv.show?.experience" />
    <CertificatesSection v-if="cv.certificates?.length" />
    <SkillsSection />
    <ProjectsSection />
    <ServicesSection v-if="cv.services?.length" />
    <TestimonialsSection v-if="cv.testimonials?.length" />
    <ContactSection />
  </main>
  <CvModal v-if="route.name === 'cv'" />
</template>
