/* =====================================================================
 *  CV PDF — dựng tờ CV A4 từ CV_DATA và xuất PDF
 *   - "Tải PDF": html2pdf.js (1 click tải file .pdf)
 *   - "In / Lưu PDF": window.print() → chọn "Save as PDF" (chữ vector, copy được)
 * ===================================================================== */
(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function initials(name) {
    const parts = name.trim().split(/\s+/);
    return ((parts[parts.length - 2] || '')[0] || '') + (parts[parts.length - 1][0] || '');
  }

  function blockHead(icon, title) {
    return `<div class="cv-block-head"><span class="ico"><i class="${icon}"></i></span><h3>${esc(title)}</h3><span class="rule"></span></div>`;
  }

  function buildSheet(data, avatarSrc) {
    const p = data.profile;
    const contacts = [
      { icon: 'fa-solid fa-phone', label: 'Điện thoại', value: p.phone },
      { icon: 'fa-solid fa-envelope', label: 'Email', value: p.email },
      { icon: 'fa-solid fa-location-dot', label: 'Địa điểm', value: p.location },
      p.birthday && { icon: 'fa-solid fa-cake-candles', label: 'Ngày sinh', value: p.birthday },
      ...p.links.map((l) => ({ icon: l.icon, label: l.label, value: l.url.replace(/^https?:\/\//, '') })),
    ].filter(Boolean);

    // Ảnh từ domain khác (Supabase) cần crossorigin để html2canvas đưa được vào PDF
    const cors = /^https?:/.test(avatarSrc || '') && !avatarSrc.startsWith(location.origin) ? ' crossorigin="anonymous"' : '';
    const avatar = avatarSrc
      ? `<img src="${esc(avatarSrc)}" alt=""${cors} />`
      : `<div class="cv-initials">${esc(initials(p.name))}</div>`;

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
            ${blockHead('fa-solid fa-address-card', 'Liên hệ')}
            <ul class="cv-contact">
              ${contacts.map((c) => `<li title="${esc(c.label)}"><i class="${c.icon}"></i><span>${esc(c.value)}</span></li>`).join('')}
            </ul>
          </section>

          <section class="cv-block">
            ${blockHead('fa-solid fa-layer-group', 'Kỹ năng')}
            ${data.skills
              .map(
                (s) => `<div class="cv-skill"><div class="cv-skill-name">${esc(s.group)}</div>
                  <div class="cv-skill-items">${s.items.map((i) => `<span>${esc(i)}</span>`).join(' <i class="sep">·</i> ')}</div></div>`
              )
              .join('')}
          </section>

          <section class="cv-block">
            ${blockHead('fa-solid fa-graduation-cap', 'Học vấn')}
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
            ${blockHead('fa-solid fa-user', 'Giới thiệu')}
            <p class="cv-summary">${esc(p.summary)}</p>
          </section>

          <section class="cv-block">
            ${blockHead('fa-solid fa-briefcase', 'Kinh nghiệm làm việc')}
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
            ${blockHead('fa-solid fa-code', 'Dự án tiêu biểu')}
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

  /* ---------- Preview scaling ---------- */
  function fitPreview() {
    const scale = document.getElementById('cvScale');
    const sheet = document.getElementById('cvSheet');
    if (!scale || !sheet) return;
    const avail = Math.min(document.querySelector('.cv-scroll').clientWidth - 32, 794);
    const k = avail / 794;
    scale.style.transform = `scale(${k})`;
    scale.style.height = `${sheet.offsetHeight * k}px`;
    scale.style.marginBottom = '0';
  }

  /* ---------- Export ---------- */
  function fileName(data) {
    const slug = data.profile.name
      .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd')
      .replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');
    return `CV_${slug}.pdf`;
  }

  async function download(data, ui) {
    const sheet = document.getElementById('cvSheet');
    if (typeof window.html2pdf === 'undefined') {
      ui.toast('Không tải được thư viện PDF (cần Internet) — chuyển sang chế độ In / Lưu PDF.');
      return printCV();
    }
    ui.loading(true);
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      await window
        .html2pdf()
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
      ui.toast('Đã tải CV PDF ✔');
    } catch (err) {
      console.error(err);
      ui.toast('Trình duyệt chặn xuất ảnh khi mở file trực tiếp — đang mở chế độ In / Lưu PDF.');
      printCV();
    } finally {
      ui.loading(false);
    }
  }

  function printCV() {
    const prev = document.title;
    document.title = fileName(window.CV_DATA).replace(/\.pdf$/, '');
    window.print();
    setTimeout(() => (document.title = prev), 500);
  }

  window.CVPdf = { buildSheet, fitPreview, download, printCV };
})();
