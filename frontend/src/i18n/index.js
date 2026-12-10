/* =====================================================================
 *  Song ngữ Việt / Anh
 *    t('nav.about')            → chữ theo ngôn ngữ đang chọn
 *    t('hero.avatarAlt', { name })  → thay {name}
 *  Ngôn ngữ lưu trong localStorage; link ?lang=en mở thẳng bản tiếng Anh.
 * ===================================================================== */
import { ref, watch } from 'vue';
import messages from './messages.js';

export const LOCALES = ['vi', 'en'];

function initial() {
  const q = new URLSearchParams(location.search).get('lang');
  if (LOCALES.includes(q)) return q;
  const saved = localStorage.getItem('lang');
  return LOCALES.includes(saved) ? saved : 'vi';
}

export const locale = ref(initial());

watch(
  locale,
  (l) => {
    localStorage.setItem('lang', l);
    document.documentElement.lang = l;
  },
  { immediate: true }
);

export const toggleLocale = () => (locale.value = locale.value === 'vi' ? 'en' : 'vi');

const get = (obj, key) => key.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

/** Lấy chữ theo khoá; chuỗi có {x} được thay bằng params.x */
export function t(key, params) {
  let v = get(messages[locale.value], key) ?? get(messages.vi, key) ?? key;
  if (params && typeof v === 'string') v = v.replace(/\{(\w+)\}/g, (_, k) => params[k] ?? '');
  return v;
}

/** Định dạng ngày theo ngôn ngữ */
export const formatDate = (d, opts = { year: 'numeric', month: 'long', day: 'numeric' }) =>
  new Date(d).toLocaleDateString(locale.value === 'vi' ? 'vi-VN' : 'en-US', opts);
