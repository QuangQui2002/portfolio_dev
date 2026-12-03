<script setup>
/* Màn hình khởi động kiểu terminal — chỉ chạy lần đầu mỗi phiên */
import { ref, onMounted, watch } from 'vue';
import { state } from '@/store.js';
import { reduceMotion } from '@/lib/effects.js';

const lines = ref([]);
const progress = ref(0);
const done = ref(false);

function finish() {
  done.value = true;
  state.booted = true;
}

function run() {
  const d = state.data;
  const steps = [
    '> booting portfolio.sys',
    `> loading profile: ${d.profile.name}`,
    `> mounting skills [${d.skills.length} modules]`,
    `> fetching projects [${d.projects.length}]`,
    '> compiling CV ... ',
  ];
  let i = 0;
  (function next() {
    if (i < steps.length) {
      lines.value.push(steps[i]);
      progress.value = ((i + 1) / steps.length) * 100;
      i++;
      return setTimeout(next, 230);
    }
    setTimeout(() => {
      sessionStorage.setItem('booted', '1');
      finish();
    }, 250);
  })();
}

onMounted(() => {
  if (reduceMotion || sessionStorage.getItem('booted')) {
    // Chờ dữ liệu sẵn sàng rồi mới cho nội dung hiện ra
    if (state.ready) finish();
    else watch(() => state.ready, (v) => v && finish());
    return;
  }
  if (state.ready) run();
  else watch(() => state.ready, (v) => v && run());
});
</script>

<template>
  <div id="preloader" :class="{ done }" aria-hidden="true">
    <div class="boot">
      <div class="boot-head"><span></span><span></span><span></span><em>qui@portfolio: ~</em></div>
      <pre class="boot-body"><template v-for="(l, i) in lines" :key="i">{{ l }} <span class="ok">✔</span>
</template></pre>
      <div class="boot-bar"><i :style="{ width: progress + '%' }"></i></div>
    </div>
  </div>
</template>
