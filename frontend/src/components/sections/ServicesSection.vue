<script setup>
import { reactive, ref, computed } from 'vue';
import { cv, toast } from '@/store.js';
import { sendMessage } from '@/lib/contact.js';
import { track } from '@/lib/track.js';
import { t } from '@/i18n/index.js';
import SectionHead from '@/components/SectionHead.vue';

const form = reactive({ name: '', email: '', phone: '', company: '', service: '', budget: '', timeline: '', message: '', website: '' });
const sending = ref(false);
const budgets = computed(() => t('services.budgets'));
const timelines = computed(() => t('services.timelines'));

async function submit() {
  sending.value = true;
  try {
    const { name, email, message, website, ...meta } = form;
    const r = await sendMessage({ type: 'quote', name, email, message, meta, website });
    track('quote');
    if (r === 'sent') {
      Object.keys(form).forEach((k) => (form[k] = ''));
      toast(t('services.sent'));
    } else toast(t('contact.openingMail'));
  } catch (err) {
    toast(err.message && err.message !== 'NO_API' ? err.message : t('contact.failed'));
  } finally {
    sending.value = false;
  }
}
</script>

<template>
  <section id="services" class="section">
    <div class="container">
      <SectionHead index="05" :title="t('services.title')" code="services" />
      <p v-reveal class="section-lead">{{ t('services.lead') }}</p>

      <div class="services-grid">
        <div v-for="(s, i) in cv.services" :key="i" v-reveal class="service-card card" :data-delay="(i % 4) + 1">
          <span class="service-icon"><i :class="s.icon"></i></span>
          <h3>{{ s.title }}</h3>
          <p>{{ s.desc }}</p>
          <ul>
            <li v-for="(it, k) in s.items" :key="k"><i class="fa-solid fa-check"></i> {{ it }}</li>
          </ul>
        </div>
      </div>

      <div v-if="cv.process?.length" v-reveal class="process">
        <h3 class="col-title"><i class="fa-solid fa-route"></i> {{ t('services.process') }}</h3>
        <ol class="process-steps">
          <li v-for="(p, i) in cv.process" :key="i">
            <span class="step-n mono">{{ String(i + 1).padStart(2, '0') }}</span>
            <b>{{ p.title }}</b>
            <span>{{ p.desc }}</span>
          </li>
        </ol>
      </div>

      <form id="quote" v-reveal class="quote card" @submit.prevent="submit">
        <div class="quote-head">
          <div>
            <h3><i class="fa-solid fa-file-invoice-dollar"></i> {{ t('services.quoteTitle') }}</h3>
            <p>{{ t('services.quoteLead') }}</p>
          </div>
          <a v-if="cv.booking?.url" class="btn btn-ghost btn-sm" :href="cv.booking.url" target="_blank" rel="noopener">
            <i class="fa-solid fa-calendar-check"></i> {{ t('services.book') }}
          </a>
        </div>
        <div class="quote-grid">
          <label class="field">
            <span>{{ t('services.service') }}</span>
            <select v-model="form.service">
              <option value="">{{ t('services.choose') }}</option>
              <option v-for="(s, i) in cv.services" :key="i" :value="s.title">{{ s.title }}</option>
            </select>
          </label>
          <label class="field">
            <span>{{ t('services.budget') }}</span>
            <select v-model="form.budget">
              <option value="">{{ t('services.choose') }}</option>
              <option v-for="b in budgets" :key="b" :value="b">{{ b }}</option>
            </select>
          </label>
          <label class="field">
            <span>{{ t('services.timeline') }}</span>
            <select v-model="form.timeline">
              <option value="">{{ t('services.choose') }}</option>
              <option v-for="x in timelines" :key="x" :value="x">{{ x }}</option>
            </select>
          </label>
          <label class="field"><span>{{ t('contact.name') }} *</span><input v-model="form.name" required maxlength="120" /></label>
          <label class="field"><span>Email *</span><input v-model="form.email" type="email" required maxlength="200" /></label>
          <label class="field"><span>{{ t('services.phone') }}</span><input v-model="form.phone" maxlength="30" /></label>
          <label class="field wide"><span>{{ t('services.company') }}</span><input v-model="form.company" maxlength="200" /></label>
          <label class="field wide">
            <span>{{ t('services.details') }} *</span>
            <textarea v-model="form.message" rows="4" required maxlength="5000" :placeholder="t('services.detailsPh')"></textarea>
          </label>
          <input v-model="form.website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" />
        </div>
        <button class="btn btn-primary" type="submit" :disabled="sending"><i class="fa-solid fa-paper-plane"></i> {{ t('services.submit') }}</button>
      </form>
    </div>
  </section>
</template>
