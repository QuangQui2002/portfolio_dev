/* =====================================================================
 *  CV PDF — dựng tờ CV A4 từ dữ liệu và xuất PDF
 *   - "Tải PDF": html2pdf.js (chỉ tải thư viện khi bấm nút)
 *   - "In / Lưu PDF": window.print() → chọn "Lưu dưới dạng PDF" (chữ vector, copy được)
 * ===================================================================== */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function initials(name) {
  const parts = name.trim().split(/\s+/);
  return ((parts[parts.length - 2] || '')[0] || '') + (parts[parts.length - 1][0] || '');
}

const blockHead = (icon, title) =>
  `<div class="cv-block-head"><span class="ico"><i class="${icon}"></i></span><h3>${esc(title)}</h3><span class="rule"></span></div>`;

const DEFAULT_LABELS = {
  contact: 'Liên hệ', skills: 'Kỹ năng', education: 'Học vấn', summary: 'Giới thiệu',
  experience: 'Kinh nghiệm làm việc', projects: 'Dự án tiêu biểu',
  phone: 'Điện thoại', email: 'Email', location: 'Địa điểm', birthday: 'Ngày sinh',
};

/** HTML của tờ CV (dùng cho cả xem trước, in và tải PDF). L = nhãn theo ngôn ngữ */
export function buildSheet(data, avatarSrc, L = DEFAULT_LABELS) {
  const p = data.profile;
  const contacts = [
    { icon: 'fa-solid fa-phone', label: L.phone, value: p.phone },
    { icon: 'fa-solid fa-envelope', label: L.email, value: p.email },
    { icon: 'fa-solid fa-location-dot', label: L.location, value: p.location },
    p.birthday && { icon: 'fa-solid fa-cake-candles', label: L.birthday, value: p.birthday },
    ...p.links.map((l) => ({ icon: l.icon, label: l.label, value: l.url.replace(/^https?:\/\//, '') })),
  ].filter(Boolean);

  // Ảnh từ domain khác (Supabase) cần crossorigin để html2canvas đưa được vào PDF
  const cors = /^https?:/.test(avatarSrc || '') && !avatarSrc.startsWith(location.origin) ? ' crossorigin="anonymous"' : '';
  const avatar = avatarSrc ? `<img src="${esc(avatarSrc)}" alt=""${cors} />` : `<div class="cv-initials">${esc(initials(p.name))}</div>`;
  const projects = data.projects.filter((x) => x.inCV !== false);

  return `
    <header class="cv-header">
      <div class="cv-avatar">${avatar}</div>
      <div class="cv-id">
        <h1 class="cv-name">${esc(p.name)}</h1>
        <div class="cv-title">${esc(p.title)} <span>· ${esc(p.orientation)}</span></div>
        <div class="cv-tagline">${esc(p.intro)}</div>
        <span class="cv-code">&lt;/&gt; github.com/${esc(data.github.username)}</span>
      </div>
    </header>

    <div class="cv-body">
      <aside class="cv-side">
        <section class="cv-block">
          ${blockHead('fa-solid fa-address-card', L.contact)}
          <ul class="cv-contact">
            ${contacts.map((c) => `<li title="${esc(c.label)}"><i class="${c.icon}"></i><span>${esc(c.value)}</span></li>`).join('')}
          </ul>
        </section>

        <section class="cv-block">
          ${blockHead('fa-solid fa-layer-group', L.skills)}
          ${data.skills
            .map(
              (s) => `<div class="cv-skill"><div class="cv-skill-name">${esc(s.group)}</div>
                <div class="cv-skill-items">${s.items.map((i) => `<span>${esc(i)}</span>`).join(' <i class="sep">·</i> ')}</div></div>`
            )
            .join('')}
        </section>

        <section class="cv-block">
          ${blockHead('fa-solid fa-graduation-cap', L.education)}
          ${data.education
            .map(
              (e) => `<div class="cv-edu"><div class="cv-edu-period">${esc(e.period)}</div>
                <div class="cv-edu-school">${esc(e.school)}</div><div class="cv-edu-major">${esc(e.major)}</div></div>`
            )
            .join('')}
        </section>
      </aside>

      <div class="cv-main">
        <section class="cv-block">
          ${blockHead('fa-solid fa-user', L.summary)}
          <p class="cv-summary">${esc(p.summary)}</p>
        </section>

        <section class="cv-block">
          ${blockHead('fa-solid fa-briefcase', L.experience)}
          ${data.experience
            .map(
              (x) => `<div class="cv-item">
                <div class="cv-item-top"><span class="cv-item-role">${esc(x.role)}</span><span class="cv-item-period">${esc(x.period)}</span></div>
                ${x.company ? `<div class="cv-item-sub">${esc(x.company)}</div>` : ''}
                <ul>${x.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
              </div>`
            )
            .join('')}
        </section>

        ${
          projects.length
            ? `<section class="cv-block">
          ${blockHead('fa-solid fa-code', L.projects)}
          <div class="cv-projects">
            ${projects
              .map(
                (pr) => `<div class="cv-project">
                  <div class="cv-project-top"><span class="cv-project-name">${esc(pr.name)}</span><span class="cv-project-lang">${esc(pr.language)}</span></div>
                  <p class="cv-project-desc">${esc(pr.description)}</p>
                  ${pr.github ? `<a class="cv-project-link" href="${esc(pr.github)}"><i class="fa-brands fa-github"></i>${esc(pr.github.split('/').filter(Boolean).pop())}</a>` : ''}
                </div>`
              )
              .join('')}
          </div>
        </section>`
            : ''
        }
      </div>
    </div>

    <footer class="cv-footer"><span>${esc(p.name)} — <b>${esc(p.title)}</b></span><span>${esc(p.email)}</span></footer>
  `;
}

/** Tên file PDF: CV_Dao_Lam_Quang_Qui.pdf */
export function fileName(data) {
  const slug = data.profile.name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  return `CV_${slug}.pdf`;
}

export function printCV(data) {
  const prev = document.title;
  document.title = fileName(data).replace(/\.pdf$/, '');
  window.print();
  setTimeout(() => (document.title = prev), 500);
}

/** Tải PDF (ảnh chụp tờ CV). Lỗi → chuyển sang In / Lưu PDF. */
export async function downloadPdf(sheet, data, ui) {
  ui.loading(true);
  try {
    const { default: html2pdf } = await import('html2pdf.js');
    if (document.fonts?.ready) await document.fonts.ready;
    await html2pdf()
      .set({
        margin: 0,
        filename: fileName(data),
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2.5, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0, windowWidth: 794 },
        jsPDF: { unit: 'px', format: [794, 1123], orientation: 'portrait', hotfixes: ['px_scaling'] },
        pagebreak: { mode: ['css', 'legacy'], avoid: ['.cv-item', '.cv-project', '.cv-edu', '.cv-skill', '.cv-block-head'] },
      })
      .from(sheet)
      .save();
    ui.toast(ui.okText || 'Đã tải CV PDF ✔');
  } catch (err) {
    console.error(err);
    ui.toast(ui.failText || 'Không tạo được file PDF — đang mở chế độ In / Lưu PDF.');
    printCV(data);
  } finally {
    ui.loading(false);
  }
}
