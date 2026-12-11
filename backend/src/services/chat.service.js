/* =====================================================================
 *  Chatbot "Hỏi về tôi" — trả lời dựa trên dữ liệu CV, dùng Claude API
 *
 *  Cần thông tin đăng nhập Anthropic:
 *    - Máy cá nhân: `ant auth login` (rồi đặt CHAT_ENABLED=true), hoặc ANTHROPIC_API_KEY
 *    - Render: biến môi trường ANTHROPIC_API_KEY
 * ===================================================================== */
import Anthropic from '@anthropic-ai/sdk';
import { getContent } from './content.service.js';

const MODEL = 'claude-opus-5-5';
let client;
const getClient = () => (client ||= new Anthropic());

/** Rút gọn dữ liệu CV thành văn bản ngắn làm "kiến thức" cho chatbot */
function knowledge(d) {
  const p = d.profile;
  const lines = [
    `Tên: ${p.name}`,
    `Chức danh: ${p.title} — định hướng ${p.orientation}`,
    `Giới thiệu: ${p.summary}`,
    d.show?.location && `Địa điểm: ${p.location}`,
    `Email: ${p.email}`,
    p.zalo && 'Zalo: bấm nút Zalo ở góc phải dưới của website',
    d.show?.phone && p.phone && `Điện thoại: ${p.phone}`,
    ...p.links.map((l) => `${l.label}: ${l.url}`),
    '',
    'KINH NGHIỆM:',
    ...d.experience.map((x) => `- ${x.role}${x.company ? ` tại ${x.company}` : ''} (${x.period}): ${x.points.join(' ')}`),
    '',
    'HỌC VẤN:',
    ...d.education.map((e) => `- ${e.school}, ${e.major} (${e.period})`),
    '',
    'KỸ NĂNG:',
    ...d.skills.map((s) => `- ${s.group}: ${s.items.join(', ')}`),
    '',
    'DỰ ÁN:',
    ...d.projects.map(
      (pr) =>
        `- ${pr.name} [${(pr.tech || []).join(', ')}]: ${pr.description} ${(pr.highlights || []).join(' ')}` +
        `${pr.role ? ` Vai trò: ${pr.role}.` : ''}${d.show?.projectGithub && pr.github ? ` GitHub: ${pr.github}` : ''}`
    ),
  ];
  if (d.services?.length) {
    lines.push('', 'DỊCH VỤ NHẬN LÀM:', ...d.services.map((s) => `- ${s.title}: ${s.desc}`));
  }
  if (d.now?.items?.length) lines.push('', 'HIỆN ĐANG LÀM:', ...d.now.items.map((x) => `- ${x}`));
  return lines.filter((l) => l !== false && l !== undefined).join('\n');
}

async function systemPrompt() {
  const d = await getContent();
  return `Bạn là trợ lý trên website portfolio của ${d.profile.name}. Khách truy cập (thường là nhà tuyển dụng hoặc khách hàng) hỏi về ${d.profile.name}; bạn trả lời thay mặt website, xưng "mình" và gọi ${d.profile.shortName || d.profile.name} ở ngôi thứ ba.

Cách trả lời:
- Chỉ dựa vào thông tin trong phần HỒ SƠ bên dưới. Điều gì hồ sơ không nói tới thì nói rõ là chưa có thông tin, rồi gợi ý liên hệ trực tiếp qua email ${d.profile.email} hoặc trang /contact. Không suy đoán, không bịa số liệu, tên công ty hay mức lương.
- Trả lời bằng đúng ngôn ngữ khách dùng (tiếng Việt hoặc tiếng Anh).
- Ngắn gọn: thường 2–5 câu, dùng gạch đầu dòng khi liệt kê. Không dùng tiêu đề Markdown.
- Khi nhắc tới dự án, có thể gợi ý đường dẫn /projects/<tên-thư-mục> để xem chi tiết; xem dịch vụ ở /services, hỏi báo giá ở /contact.
- Câu hỏi không liên quan tới ${d.profile.name} (viết code hộ, kiến thức chung…): từ chối nhẹ nhàng trong một câu và quay lại chủ đề.

HỒ SƠ:
${knowledge(d)}`;
}

/**
 * Stream câu trả lời. onText(delta) nhận từng đoạn chữ.
 * Trả về { refused: boolean }.
 */
export async function streamAnswer(messages, { onText, signal }) {
  const system = await systemPrompt();
  const stream = getClient().beta.messages.stream(
    {
      model: MODEL,
      max_tokens: 4000,
      // Câu hỏi đơn giản → effort thấp cho nhanh và rẻ
      output_config: { effort: 'low' },
      // Hồ sơ giống nhau ở mọi câu hỏi → cache để giảm chi phí
      system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
      messages,
      // Nếu model từ chối vì bộ lọc an toàn, API tự chạy lại trên model dự phòng
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    },
    { signal }
  );
  stream.on('text', onText);
  const final = await stream.finalMessage();
  return { refused: final.stop_reason === 'refusal' };
}

export { Anthropic };
