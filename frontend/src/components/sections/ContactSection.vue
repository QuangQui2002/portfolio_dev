<script setup>
import { reactive, ref, computed } from 'vue';
import { state, profile, toast } from '@/store.js';
import { api } from '@/lib/api.js';
import SectionHead from '@/components/SectionHead.vue';

const P = profile;
const cards = computed(() => [
  { icon: 'fa-solid fa-envelope', label: 'email', value: P.value.email, url: `mailto:${P.value.email}` },
  { icon: 'fa-solid fa-phone', label: 'điện thoại', value: P.value.phone, url: `tel:${P.value.phone.replace(/\s/g, '')}` },
  ...P.value.links
    .filter((l) => l.key !== 'portfolio')
    .map((l) => ({ icon: l.icon, label: l.label.toLowerCase(), value: l.value, url: l.url, ext: true })),
]);

const form = reactive({ name: '', email: '', message: '', website: '' }); // website = ô chống spam
const sending = ref(false);

async function submit() {
  // Có backend (chế độ Supabase) → lưu tin nhắn
  if (state.source === 'api') {
    sending.value = true;
    try {
      await api('/contact', { method: 'POST', body: JSON.stringify(form) });
      Object.assign(form, { name: '', email: '', message: '', website: '' });
      toast('Đã gửi tin nhắn — cảm ơn bạn! ✔');
    } catch (err) {
      toast(err.message === 'NO_API' ? 'Gửi thất bại, vui lòng thử lại.' : err.message);
    } finally {
      sending.value = false;
    }
    return;
  }
  // Không có backend → mở ứng dụng email
  const subject = `[Portfolio] Liên hệ từ ${form.name}`;
  const body = `${form.message}\n\n— ${form.name} (${form.email})`;
  location.href = `mailto:${P.value.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  toast('Đang mở ứng dụng email của bạn…');
}
</script>

<template>
  <section id="contact" class="section">
    <div class="container">
      <SectionHead index="05" title="Liên hệ" code="contact" />
      <div class="contact-grid">
        <div v-reveal class="contact-cards">
          <a
            v-for="c in cards"
            :key="c.label"
            class="contact-card card"
            :href="c.url"
            :target="c.ext ? '_blank' : undefined"
            :rel="c.ext ? 'noopener' : undefined"
          >
            <i class="ic" :class="c.icon"></i>
            <div><small>{{ c.label }}</small><b>{{ c.value }}</b></div>
            <i class="arrow fa-solid fa-arrow-right"></i>
          </a>
        </div>

        <form v-reveal class="terminal-form" data-delay="1" @submit.prevent="submit">
          <div class="code-head"><span></span><span></span><span></span><em>send_message.sh</em></div>
          <div class="form-body">
            <label><span class="mono">$ name</span><input v-model="form.name" name="name" required placeholder="Họ và tên của bạn" /></label>
            <label><span class="mono">$ email</span><input v-model="form.email" name="email" type="email" required placeholder="email@domain.com" /></label>
            <label>
              <span class="mono">$ message</span>
              <textarea v-model="form.message" name="message" rows="5" required placeholder="Nội dung bạn muốn trao đổi..."></textarea>
            </label>
            <input v-model="form.website" class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
            <button class="btn btn-primary" type="submit" :disabled="sending"><i class="fa-solid fa-paper-plane"></i> Gửi tin nhắn</button>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>
