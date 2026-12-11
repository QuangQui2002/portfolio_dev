<script setup>
import { reactive, ref, computed } from 'vue';
import { cv, profile, toast, zaloUrl } from '@/store.js';
import { sendMessage } from '@/lib/contact.js';
import { track } from '@/lib/track.js';
import { t } from '@/i18n/index.js';
import SectionHead from '@/components/SectionHead.vue';
import ZaloIcon from '@/components/ZaloIcon.vue';
import { sectionIndex } from '@/router/sections.js';

const P = profile;
const cards = computed(() => [
  ...(zaloUrl.value ? [{ zalo: true, label: 'zalo', value: t('contact.zalo'), url: zaloUrl.value, ext: true }] : []),
  { icon: 'fa-solid fa-envelope', label: t('about.email'), value: P.value.email, url: `mailto:${P.value.email}` },
  ...(cv.value.show?.phone ? [{ icon: 'fa-solid fa-phone', label: t('about.phone'), value: P.value.phone, url: `tel:${P.value.phone.replace(/\s/g, '')}` }] : []),
  ...P.value.links
    .filter((l) => l.key !== 'portfolio')
    .map((l) => ({ icon: l.icon, label: l.label.toLowerCase(), value: l.value, url: l.url, ext: true })),
]);

const EMPTY = { name: '', email: '', service: '', message: '', website: '' }; // website = ô chống spam
const form = reactive({ ...EMPTY });
const sending = ref(false);

async function submit() {
  sending.value = true;
  try {
    // Có chọn dịch vụ → tính là yêu cầu báo giá
    const { service, ...rest } = form;
    const r = await sendMessage({ type: service ? 'quote' : 'contact', ...rest, meta: { service } });
    if (service) track('quote');
    if (r === 'sent') {
      Object.assign(form, EMPTY);
      toast(t('contact.sent'));
    } else toast(t('contact.openingMail'));
  } catch (err) {
    toast(err.message && err.message !== 'NO_API' ? err.message : t('contact.failed'));
  } finally {
    sending.value = false;
  }
}
</script>

<template>
  <section id="contact" class="section">
    <div class="container">
      <SectionHead :index="sectionIndex('contact')" :title="t('contact.title')" code="contact" />
      <div class="contact-grid">
        <div v-reveal class="contact-cards">
          <a
            v-for="c in cards"
            :key="c.url"
            class="contact-card card"
            :href="c.url"
            :target="c.ext ? '_blank' : undefined"
            :rel="c.ext ? 'noopener' : undefined"
          >
            <span v-if="c.zalo" class="ic ic-zalo"><ZaloIcon /></span>
            <i v-else class="ic" :class="c.icon"></i>
            <div><small>{{ c.label }}</small><b>{{ c.value }}</b></div>
            <i class="arrow fa-solid fa-arrow-right"></i>
          </a>
          <a v-if="cv.booking?.url" class="contact-card card" :href="cv.booking.url" target="_blank" rel="noopener">
            <i class="ic fa-solid fa-calendar-check"></i>
            <div><small>{{ t('contact.book') }}</small><b>{{ cv.booking.url.replace(/^https?:\/\//, '') }}</b></div>
            <i class="arrow fa-solid fa-arrow-right"></i>
          </a>
        </div>

        <form v-reveal class="terminal-form" data-delay="1" @submit.prevent="submit">
          <div class="code-head"><span></span><span></span><span></span><em>send_message.sh</em></div>
          <div class="form-body">
            <label><span class="mono">$ name</span><input v-model="form.name" name="name" required maxlength="120" :placeholder="t('contact.name')" /></label>
            <label><span class="mono">$ email</span><input v-model="form.email" name="email" type="email" required maxlength="200" placeholder="email@domain.com" /></label>
            <label v-if="cv.services?.length" class="wide">
              <span class="mono">$ service</span>
              <select v-model="form.service" name="service">
                <option value="">{{ t('contact.noService') }}</option>
                <option v-for="(s, i) in cv.services" :key="i" :value="s.title">{{ s.title }}</option>
              </select>
            </label>
            <label class="wide">
              <span class="mono">$ message</span>
              <textarea v-model="form.message" name="message" rows="5" required maxlength="5000" :placeholder="t('contact.message')"></textarea>
            </label>
            <input v-model="form.website" class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
            <button class="btn btn-primary" type="submit" :disabled="sending"><i class="fa-solid fa-paper-plane"></i> {{ t('contact.send') }}</button>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>
