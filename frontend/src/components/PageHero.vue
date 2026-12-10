<script setup>
/* Phần đầu của các trang riêng (blog, /uses, /now…) */
defineProps({
  back: { type: Object, default: null }, // { to, label }
  code: { type: String, default: '' },
  title: { type: String, required: true },
  lead: { type: String, default: '' },
});
</script>

<template>
  <header class="page-hero">
    <div class="container narrow">
      <RouterLink v-if="back" :to="back.to" class="page-back"><i class="fa-solid fa-arrow-left"></i> {{ back.label }}</RouterLink>
      <span v-if="code" class="mono page-code">// {{ code }}</span>
      <h1 class="page-title">{{ title }}</h1>
      <p v-if="lead" class="page-lead">{{ lead }}</p>
      <slot />
    </div>
  </header>
</template>
