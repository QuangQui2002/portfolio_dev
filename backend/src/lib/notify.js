/* =====================================================================
 *  Gửi thông báo khi có tin nhắn liên hệ / yêu cầu báo giá
 *   - Telegram: TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID
 *   - Email (Resend): RESEND_API_KEY + CONTACT_TO_EMAIL
 *  Kênh nào chưa cấu hình thì bỏ qua. Lỗi gửi không làm hỏng request.
 * ===================================================================== */
import { env } from '../config/env.js';

const escHtml = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Chuyển tin nhắn thành danh sách dòng "Nhãn: giá trị" */
function lines(msg) {
  const out = [
    ['Loại', msg.type === 'quote' ? 'Yêu cầu báo giá' : 'Liên hệ'],
    ['Họ tên', msg.name],
    ['Email', msg.email],
  ];
  for (const [k, v] of Object.entries(msg.meta || {})) if (v) out.push([k, v]);
  return out;
}

async function sendTelegram(msg) {
  if (!env.telegramToken || !env.telegramChatId) return;
  const head = lines(msg).map(([k, v]) => `<b>${escHtml(k)}:</b> ${escHtml(v)}`).join('\n');
  const text = `📬 <b>Portfolio</b>\n${head}\n\n${escHtml(msg.message).slice(0, 3500)}`;
  const res = await fetch(`https://api.telegram.org/bot${env.telegramToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: env.telegramChatId, text, parse_mode: 'HTML', disable_web_page_preview: true }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Telegram ${res.status}`);
}

async function sendEmail(msg) {
  if (!env.resendKey || !env.contactTo) return;
  const rows = lines(msg)
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#64748b">${escHtml(k)}</td><td>${escHtml(v)}</td></tr>`)
    .join('');
  const html = `<table>${rows}</table><p style="white-space:pre-wrap;margin-top:16px">${escHtml(msg.message)}</p>`;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.resendKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.contactFrom,
      to: [env.contactTo],
      reply_to: msg.email,
      subject: `[Portfolio] ${msg.type === 'quote' ? 'Yêu cầu báo giá' : 'Liên hệ'} từ ${msg.name}`,
      html,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}`);
}

/** Gửi qua mọi kênh đã cấu hình. Trả về số kênh gửi thành công. */
export async function notifyNewMessage(msg) {
  const tasks = [];
  if (env.telegramToken && env.telegramChatId) tasks.push(sendTelegram(msg));
  if (env.resendKey && env.contactTo) tasks.push(sendEmail(msg));
  const results = await Promise.allSettled(tasks);
  results.forEach((r) => r.status === 'rejected' && console.warn('⚠ Gửi thông báo thất bại:', r.reason?.message));
  return results.filter((r) => r.status === 'fulfilled').length;
}
