/* =====================================================================
 *  Gửi tin nhắn liên hệ / yêu cầu báo giá
 *   - Backend bật tính năng liên hệ → gửi qua API (lưu + báo Telegram/email)
 *   - Không có backend → mở ứng dụng email của người gửi với nội dung điền sẵn
 * ===================================================================== */
import { state, profile } from '@/store.js';
import { api } from '@/lib/api.js';
import { t } from '@/i18n/index.js';

const META_LABELS = { company: 'company', service: 'service', budget: 'budget', timeline: 'timeline', phone: 'phone' };

/** @returns {'sent'|'mail'} */
export async function sendMessage({ type = 'contact', name, email, message, meta = {}, website = '' }) {
  if (state.features.contact) {
    await api('/contact', { method: 'POST', body: JSON.stringify({ type, name, email, message, meta, website }) });
    return 'sent';
  }
  const lines = Object.entries(meta)
    .filter(([, v]) => v)
    .map(([k, v]) => `${t(`services.${META_LABELS[k] || k}`)}: ${v}`);
  const subject = t(type === 'quote' ? 'contact.quoteSubject' : 'contact.mailSubject', { name });
  const body = [...lines, lines.length ? '' : null, message, '', `— ${name} (${email})`].filter((x) => x !== null).join('\n');
  location.href = `mailto:${profile.value.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return 'mail';
}
