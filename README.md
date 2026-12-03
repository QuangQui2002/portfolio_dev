<div align="center">

# 👨‍💻 Đào Lâm Quang Qui — CV & Portfolio

**Website CV cá nhân phong cách công nghệ, xuất được bản CV PDF hoàn chỉnh chỉ với một nút bấm.**

[![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)](#-công-nghệ)
[![Supabase](https://img.shields.io/badge/Supabase-tuỳ_chọn-3ECF8E?logo=supabase&logoColor=white)](#-bật-supabase--trang-quản-trị)
[![Render](https://img.shields.io/badge/Deploy-Render-46E3B7?logo=render&logoColor=white)](#-deploy-lên-render)

<!-- Thêm link demo khi deploy xong, ví dụ: **[🌐 Xem demo](https://ten-app.onrender.com)** -->

[Tính năng](#-tính-năng) •
[Bắt đầu nhanh](#-bắt-đầu-nhanh) •
[Cập nhật nội dung](#-cập-nhật-nội-dung) •
[Xuất CV PDF](#-xuất-cv-pdf) •
[Deploy](#-deploy-lên-render)

<img src="docs/screenshots/home.jpg" alt="Trang chủ" width="100%" />

</div>

---

## 📸 Ảnh chụp màn hình

<table>
  <tr>
    <td width="62%" valign="top">
      <b>Dự án</b>: ảnh tự lấy từ thư mục của từng dự án<br /><br />
      <img src="docs/screenshots/projects.jpg" alt="Phần dự án" />
    </td>
    <td width="38%" valign="top">
      <b>CV xuất ra PDF</b>: 1 trang A4<br /><br />
      <img src="docs/screenshots/cv.jpg" alt="Bản CV PDF" />
    </td>
  </tr>
</table>

## ✨ Tính năng

- 🎨 **Giao diện công nghệ**: tông xanh dương nhạt trên nền tối; mạng hạt (particle network), con trỏ phát sáng, chữ glitch, dòng chữ tự gõ, thẻ nghiêng 3D, màn hình khởi động kiểu terminal.
- 📄 **Xuất CV PDF**: xem trước tờ A4, rồi **Tải PDF** ngay hoặc **In / Lưu PDF** (chữ sắc nét, copy được, link bấm được).
- 🖼️ **Ảnh tự động**: bỏ ảnh vào thư mục là web tự nhận, đặt tên file tuỳ ý, có thư viện ảnh cho từng dự án.
- 📝 **Một file dữ liệu duy nhất**: sửa `cv-data.js` là cả website lẫn bản CV PDF cùng cập nhật.
- 📱 **Responsive**: hiển thị tốt trên máy tính, tablet và điện thoại.
- 🗄️ **Sẵn sàng mở rộng**: backend Express + Supabase và trang quản trị `/admin` đã viết sẵn, bật lên khi cần.

## 🧰 Công nghệ

| Phần | Công nghệ |
|---|---|
| **Frontend** | HTML, CSS, JavaScript thuần (không cần build), Font Awesome, html2pdf.js |
| **Backend** | Node.js 22, Express 4, Helmet (CSP), compression, express-rate-limit |
| **Dữ liệu** *(tuỳ chọn)* | Supabase (PostgreSQL + Storage), JWT cho trang quản trị |
| **Trang quản trị** | Vue 3 (ESM, không cần build) |
| **Deploy** | Render (Blueprint `render.yaml`) |

## 🚀 Bắt đầu nhanh

> Yêu cầu: **Node.js 22.9** trở lên.

```bash
npm install     # lần đầu: cài thư viện (tự cài luôn cho backend)
npm run dev     # mở http://localhost:3000
```

| Lệnh | Tác dụng |
|---|---|
| `npm run dev` | Chạy để phát triển: sửa backend thì server tự khởi động lại, sửa giao diện thì F5 |
| `npm start` | Chạy giống trên Render (không tự khởi động lại) |
| `npm run images` | Quét lại thư mục ảnh (khi không chạy server) |
| `npm run seed` | Chép dữ liệu tĩnh lên Supabase (khi bật Supabase) |

> [!TIP]
> Báo *"Cổng 3000 đang được dùng"* nghĩa là đã có server khác đang chạy. Tắt nó đi, hoặc đặt `PORT=3001` trong `backend/.env`.

<details>
<summary><b>📁 Cấu trúc thư mục</b></summary>

```
portfolio_qui_dev/
├── frontend/                  Trang CV (HTML/CSS/JS thuần)
│   ├── index.html
│   ├── assets/css/            style.css (website) · cv-sheet.css (tờ CV A4)
│   ├── assets/js/             main.js · effects.js · cv-pdf.js · images.js · config.js
│   ├── data/cv-data.js        ★ NỘI DUNG CHÍNH
│   ├── data/image-manifest.js   danh sách ảnh (tự tạo, không sửa tay)
│   └── images/                ★ ẢNH: avatar/ và projects/<thư mục dự án>/
├── backend/                   Server Express
│   ├── src/server.js          Khởi động, bảo mật, phục vụ frontend + admin
│   ├── src/config/            Biến môi trường, chọn chế độ dữ liệu
│   ├── src/lib/ middleware/ routes/ services/
│   ├── scripts/               seed.js (lên Supabase) · build-images.js (quét ảnh)
│   └── .env.example           Mẫu cấu hình (KHÔNG chứa giá trị thật)
├── admin/                     Trang quản trị (chỉ chạy khi bật Supabase)
├── supabase/schema.sql        Tạo bảng + bucket ảnh
├── docs/screenshots/          Ảnh minh hoạ cho README
└── render.yaml                Cấu hình deploy Render
```

</details>

## 📝 Cập nhật nội dung

Toàn bộ nội dung nằm trong **[`frontend/data/cv-data.js`](frontend/data/cv-data.js)**: thông tin cá nhân, kinh nghiệm, học vấn, kỹ năng và dự án.

### Ảnh

| Loại | Đặt ở đâu |
|---|---|
| Ảnh đại diện | `frontend/images/avatar/` (ưu tiên file `avatar.*`, không có thì lấy ảnh đầu tiên) |
| Ảnh dự án | `frontend/images/projects/<thư mục dự án>/` (`.jpg`, `.png`, `.webp`, tên tuỳ ý) |

Khi `npm run dev` đang chạy, thêm, xoá hay đổi tên ảnh xong chỉ cần **F5** là thấy.

> [!IMPORTANT]
> Trên Render và GitHub Pages, tên file **phân biệt hoa/thường**: `Cover.JPG` khác `cover.jpg`. Nhớ commit cả `frontend/data/image-manifest.js` để bản tĩnh cũng thấy ảnh.

### Thêm dự án mới

1. Tạo thư mục `frontend/images/projects/ten_du_an/` và bỏ ảnh vào.
2. Thêm một mục vào mảng `projects` trong `cv-data.js`:

```js
{
  name: 'Tên dự án',
  folder: 'ten_du_an',            // trùng tên thư mục ảnh
  language: 'JavaScript',
  description: 'Mô tả ngắn 1–2 câu.',
  highlights: ['Điểm nổi bật 1', 'Điểm nổi bật 2'],
  tech: ['Node.js', 'MySQL'],
  github: 'https://github.com/QuangQui2002/ten_du_an',
  demo: '',                       // link demo nếu có
  cover: 'tong-quan.png',         // ảnh bìa (bỏ trống = ảnh đầu tiên)
  images: ['a.png', 'b.png'],     // thứ tự ảnh (tuỳ chọn; ảnh khác vẫn hiện, xếp sau)
  inCV: true,                     // true = đưa vào bản CV PDF
},
```

## 📄 Xuất CV PDF

Bấm **Xuất CV** trên website để xem trước tờ A4, rồi chọn:

| Cách | Ưu điểm | Lưu ý |
|---|---|---|
| **Tải PDF** | Tải ngay 1 file | Chữ dạng ảnh, không copy được; cần Internet |
| **In / Lưu PDF** | Chữ sắc nét, copy được, link bấm được | Chọn *Lưu dưới dạng PDF*, bật **Đồ họa nền**, lề **Không có** |

## 🚢 Deploy lên Render

1. Đẩy code lên GitHub.
2. Trên [Render](https://render.com) chọn **New → Blueprint**, rồi chọn repo. `render.yaml` đã cấu hình sẵn, không cần khai báo thêm biến nào.
3. Mỗi lần push, Render tự deploy lại.

> [!NOTE]
> Gói Free của Render tự "ngủ" sau 15 phút không có truy cập. Lần mở đầu tiên sau đó mất khoảng 30–60 giây.

## 🧩 Bật Supabase & trang quản trị

Mặc định website chạy bằng **dữ liệu tĩnh** (`DATA_SOURCE=static`). Khi cần sửa nội dung trực tiếp trên web, hoặc làm bản riêng cho khách hàng, chuyển sang Supabase:

| | `static` (mặc định) | `supabase` |
|---|---|---|
| Nguồn dữ liệu | `frontend/data/cv-data.js` | Database Supabase |
| Ảnh | `frontend/images/` | Supabase Storage |
| Cập nhật nội dung | Sửa file rồi push lên Git | Trang `/admin` trên web |
| Form liên hệ | Mở ứng dụng email | Lưu vào database, đọc trong `/admin` |

<details>
<summary><b>Các bước bật Supabase</b></summary>

1. Tạo project Supabase. Mở **SQL Editor** và chạy `supabase/schema.sql`.
2. Điền vào `backend/.env`: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `JWT_SECRET` (chuỗi ngẫu nhiên ≥ 32 ký tự).
3. Chép dữ liệu tĩnh hiện có (kèm ảnh) lên Supabase:
   ```bash
   npm run seed          # chỉ nạp vào bảng còn trống
   npm run seed:force    # XOÁ dữ liệu cũ trên Supabase rồi nạp lại
   ```
4. Đặt `DATA_SOURCE=supabase`, chạy `npm run dev`, rồi mở `http://localhost:3000/admin`.
5. Trên Render, vào **Environment**: đổi `DATA_SOURCE=supabase` và thêm 5 biến ở bước 2. Production yêu cầu `JWT_SECRET` ≥ 32 ký tự và `ADMIN_PASSWORD` ≥ 10 ký tự.

Trang `/admin` cho phép sửa hồ sơ, ảnh đại diện, kinh nghiệm, học vấn, kỹ năng và dự án (kéo thả nhiều ảnh, chọn ảnh bìa, sắp xếp), và đọc tin nhắn từ form liên hệ.

</details>

<details>
<summary><b>Làm bản riêng cho khách hàng</b></summary>

Cùng một bộ code dùng được cho nhiều khách, mỗi khách có **dữ liệu và server riêng**:

1. Tạo **project Supabase riêng** cho khách và chạy `schema.sql`.
2. Trên Render, tạo **service mới** từ cùng repo (hoặc từ nhánh `client/<ten-khach>` nếu khách cần đổi giao diện), với `DATA_SOURCE=supabase` và key Supabase của khách.
3. Nhập nội dung trong `/admin`, hoặc sửa `cv-data.js` trên nhánh của khách rồi chạy `npm run seed`.

Nếu khách chỉ khác nội dung thì không cần tạo nhánh: dùng chung `main`, mỗi service chỉ khác biến môi trường.

</details>

## 🔒 Bảo mật

- **Không bao giờ** điền key thật vào `.env.example`, vì file này được commit. Giá trị thật chỉ để trong `backend/.env` (đã `.gitignore`) hoặc trong Environment của Render.
- `SUPABASE_SERVICE_ROLE_KEY` có toàn quyền với database. Nếu lỡ lộ, vào Supabase **Project Settings → API** để tạo key mới.
- Trình duyệt không gọi thẳng Supabase: mọi thứ đi qua backend. Các bảng bật RLS và không có policy nào.
- Đăng nhập admin sai 10 lần bị khoá 15 phút; form liên hệ giới hạn 5 lần / 15 phút. Ảnh upload được kiểm tra định dạng thật, tối đa 5MB.

## 📬 Liên hệ

<div align="center">

**Đào Lâm Quang Qui** · Software Engineer · Full-Stack Developer

[![GitHub](https://img.shields.io/badge/GitHub-QuangQui2002-181717?logo=github)](https://github.com/QuangQui2002)
[![Portfolio](https://img.shields.io/badge/Portfolio-quangqui2002.github.io-0c8fd1?logo=googlechrome&logoColor=white)](https://quangqui2002.github.io)
[![Email](https://img.shields.io/badge/Email-dlquangqui%40gmail.com-EA4335?logo=gmail&logoColor=white)](mailto:dlquangqui@gmail.com)

<sub>Nếu thấy dự án hữu ích, hãy để lại một ⭐ nhé!</sub>

</div>
