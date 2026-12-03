<div align="center">

# 👨‍💻 CV & Portfolio

**Website CV cá nhân phong cách công nghệ, xuất được bản CV PDF hoàn chỉnh chỉ với một nút bấm.**

[![Vue](https://img.shields.io/badge/Vue-3-4FC08D?logo=vuedotjs&logoColor=white)](https://vuejs.org)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Vue Router](https://img.shields.io/badge/Vue_Router-4-4FC08D?logo=vuedotjs&logoColor=white)](#-đường-dẫn-router)
[![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)](#-deploy)

<!-- Thêm link demo khi deploy xong, ví dụ: **[🌐 Xem demo](https://ten-app.vercel.app)** -->

[Tính năng](#-tính-năng) •
[Công nghệ](#-công-nghệ) •
[Bắt đầu nhanh](#-bắt-đầu-nhanh) •
[Router](#-đường-dẫn-router) •
[Xuất CV PDF](#-xuất-cv-pdf) •
[Deploy](#-deploy)

<img src="docs/screenshots/home.jpg" alt="Trang chủ" width="100%" />

</div>

---

## 📸 Ảnh chụp màn hình

<table>
  <tr>
    <td width="62%" valign="top">
      <b>Dự án</b>: thư viện ảnh riêng cho từng dự án<br /><br />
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
- 📄 **Xuất CV PDF**: xem trước tờ A4, rồi tải PDF ngay hoặc in / lưu PDF với chữ sắc nét.
- 🖼️ **Ảnh tự động**: ảnh đại diện và ảnh dự án được nhận tự động, có thư viện ảnh cho từng dự án.
- 📝 **Một nguồn dữ liệu**: website và bản CV PDF luôn dùng chung một nội dung.
- 🧭 **URL rõ ràng**: một trang cuộn liền mạch nhưng mỗi phần có đường dẫn riêng, mỗi dự án có link chia sẻ riêng.
- 📱 **Responsive**: hiển thị tốt trên máy tính, tablet và điện thoại.

## 🧰 Công nghệ

| Phần | Công nghệ |
|---|---|
| **Frontend** | Vue 3 (Composition API, `<script setup>`), Vue Router 4, Vite 6 |
| **Thư viện** | html2pdf.js (chỉ tải khi bấm "Tải PDF"), Font Awesome |
| **Backend** *(tuỳ chọn)* | Node.js 22, Express 4, Helmet, compression |
| **Deploy** | Vercel (khuyên dùng) hoặc Render |

## 🚀 Bắt đầu nhanh

> Yêu cầu: **Node.js 22.9** trở lên.

```bash
npm install     # lần đầu: cài thư viện cho cả frontend và backend
npm run dev     # mở http://localhost:5173
```

| Lệnh | Tác dụng |
|---|---|
| `npm run dev` | Chạy để phát triển, sửa code là trình duyệt tự cập nhật (không cần F5) |
| `npm run build` | Build bản production vào `frontend/dist` |
| `npm run preview` | Build rồi chạy bằng server Express, giống khi deploy lên Render |

## 🧭 Đường dẫn (router)

Website vẫn là **một trang cuộn liền mạch**, nhưng mỗi phần có URL riêng: vào thẳng link nào thì trang tự cuộn tới phần đó, cuộn tới đâu thì URL đổi theo đó.

| Đường dẫn | Nội dung |
|---|---|
| `/` | Trang chủ |
| `/about` | Giới thiệu |
| `/experience` | Học vấn & Kinh nghiệm |
| `/skills` | Kỹ năng |
| `/projects` | Dự án |
| `/projects/:slug` | Chi tiết 1 dự án, vd `/projects/passbee` |
| `/contact` | Liên hệ |
| `/cv` | Xem trước & xuất CV PDF |
| *(khác)* | Trang 404 |

Toàn bộ route khai báo trong [`frontend/src/router/index.js`](frontend/src/router/index.js).

## 📄 Xuất CV PDF

Bấm **Xuất CV** trên website để xem trước tờ A4, rồi chọn:

| Cách | Ưu điểm | Lưu ý |
|---|---|---|
| **Tải PDF** | Tải ngay 1 file | Chữ dạng ảnh, không copy được; cần Internet |
| **In / Lưu PDF** | Chữ sắc nét, copy được, link bấm được | Chọn *Lưu dưới dạng PDF*, bật **Đồ họa nền**, lề **Không có** |

## 🚢 Deploy

### Vercel (khuyên dùng)

1. Đẩy code lên GitHub.
2. Trên [Vercel](https://vercel.com) chọn **Add New → Project** và chọn repo. Giữ nguyên mọi thiết lập mặc định.
3. Bấm **Deploy**. File `vercel.json` ở thư mục gốc đã cấu hình sẵn cách build và để mọi đường dẫn (`/about`, `/projects/passbee`…) đều mở đúng trang.
4. Mỗi lần push lên GitHub, Vercel tự deploy lại.

### Render

Trên [Render](https://render.com) chọn **New → Blueprint**, rồi chọn repo. `render.yaml` sẽ build frontend và chạy server Express.

> [!NOTE]
> Gói Free của Render tự "ngủ" sau 15 phút không có truy cập. Lần mở đầu tiên sau đó mất khoảng 30–60 giây.

---

<div align="center">
<sub>Nếu thấy dự án hữu ích, hãy để lại một ⭐ nhé!</sub>
</div>
