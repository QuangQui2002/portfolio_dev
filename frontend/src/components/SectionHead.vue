<script setup>
defineProps({
  index: { type: String, required: true },
  title: { type: String, required: true },
  code: { type: String, required: true },
});
</script>

<template>
  <div v-reveal class="section-head">
    <span class="section-index">{{ index }}</span>
    <h2>{{ title }} <span class="mono">// {{ code }}</span></h2>
    <div class="section-line"></div>
  </div>
</template>
