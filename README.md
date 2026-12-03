# CV & Portfolio — Đào Lâm Quang Qui

Website CV có nút xuất PDF. Hiện chạy bằng **dữ liệu tĩnh**. Backend Supabase và trang quản trị đã viết sẵn, khi cần chỉ việc bật lên (cho chính mình sau này, hoặc làm bản riêng cho khách hàng).

```
portfolio_qui_dev/
├── frontend/              Trang CV (HTML/CSS/JS thuần)
│   ├── index.html
│   ├── assets/css/        style.css (website) · cv-sheet.css (tờ CV A4)
│   ├── assets/js/         config.js · main.js · effects.js · cv-pdf.js · images.js
│   ├── data/cv-data.js    ★ DỮ LIỆU CHÍNH (chế độ tĩnh)
│   └── images/            ★ ẢNH (avatar/, projects/<folder>/)
├── admin/                 Trang quản trị: chỉ hoạt động khi DATA_SOURCE=supabase
├── backend/               Server Express
│   ├── src/
│   │   ├── server.js            Khởi động, bảo mật, phục vụ frontend + admin
│   │   ├── config/env.js        Biến môi trường, chọn chế độ dữ liệu
│   │   ├── lib/ middleware/ routes/ services/   Phần Supabase (chỉ nạp khi bật)
│   ├── scripts/seed.js    Chép dữ liệu tĩnh lên Supabase
│   ├── .env.example       Mẫu cấu hình (được commit, KHÔNG chứa giá trị thật)
│   └── .env               Cấu hình thật (bị .gitignore, không commit)
├── supabase/schema.sql    Tạo bảng + bucket ảnh
└── render.yaml            Cấu hình deploy Render
```

## Hai chế độ dữ liệu

Chọn bằng biến môi trường `DATA_SOURCE` của backend:

| | `static` (mặc định, đang dùng) | `supabase` |
|---|---|---|
| Nguồn dữ liệu | `frontend/data/cv-data.js` | Database Supabase |
| Ảnh | `frontend/images/...` | Supabase Storage |
| Cập nhật nội dung | Sửa file rồi push lên Git | Trang `/admin` trên web |
| Form liên hệ | Mở ứng dụng email | Lưu vào database, đọc trong `/admin` |
| Cần Supabase? | Không | Có |

Frontend không cần sửa gì khi đổi chế độ. Nó luôn hỏi `/api/cv`: nếu backend trả về dữ liệu thì dùng, còn không thì dùng `cv-data.js`.

---

## Chế độ tĩnh: cập nhật nội dung

**Thông tin, kinh nghiệm, kỹ năng:** sửa trong `frontend/data/cv-data.js`.

**Ảnh đại diện:** bỏ 1 ảnh vào `frontend/images/avatar/` (ưu tiên file tên `avatar.*`, không có thì lấy ảnh đầu tiên).

**Ảnh dự án:** bỏ ảnh vào `frontend/images/projects/<folder>/`, **đặt tên tuỳ ý** (`.jpg`, `.png`, `.webp`). Khi chạy `npm run dev`, server tự quét thư mục ảnh và ghi ra `frontend/data/image-manifest.js`. Thêm, xoá hay đổi tên ảnh xong thì F5 là thấy. Nếu không chạy server thì dùng `npm run images` để quét tay.

**Thêm dự án mới:**

1. Tạo thư mục `frontend/images/projects/ten_du_an/` và bỏ ảnh vào.
2. Thêm một mục vào mảng `projects` trong `cv-data.js`:

```js
{
  name: 'Tên dự án',
  folder: 'ten_du_an',          // trùng tên thư mục ảnh
  language: 'JavaScript',
  description: 'Mô tả ngắn 1–2 câu.',
  highlights: ['Điểm nổi bật 1', 'Điểm nổi bật 2'],
  tech: ['Node.js', 'MySQL'],
  github: 'https://github.com/QuangQui2002/ten_du_an',
  demo: '',                     // link demo nếu có
  cover: 'tong-quan.png',       // ảnh bìa (bỏ trống = ảnh đầu tiên)
  images: ['a.png', 'b.png'],   // thứ tự ảnh (tuỳ chọn; ảnh khác vẫn hiện, xếp sau)
  inCV: true,                   // true = đưa vào bản CV PDF
},
```

Nhớ commit cả `frontend/data/image-manifest.js` để bản deploy tĩnh (GitHub Pages) cũng thấy ảnh.

> Trên Render và GitHub Pages, tên file **phân biệt hoa/thường**: `Cover.JPG` khác `cover.jpg`.

### Chạy ở máy

Chạy tất cả từ **thư mục gốc** dự án, không cần `cd backend`:

```bash
npm install          # lần đầu: cài thư viện (tự cài luôn cho backend)
npm run dev          # chạy server → http://localhost:3000
```

| Lệnh | Tác dụng |
|---|---|
| `npm run dev` | Chạy để phát triển. Sửa file backend thì server tự khởi động lại; sửa frontend thì chỉ cần F5 |
| `npm start` | Chạy như trên Render (không tự khởi động lại) |
| `npm run images` | Quét lại thư mục ảnh (khi không chạy server) |
| `npm run seed` | Chép dữ liệu tĩnh lên Supabase (khi bật Supabase) |
| `Ctrl + C` | Dừng server |

- Cấu hình (cổng, chế độ dữ liệu…) nằm trong `backend/.env`. Báo "Cổng 3000 đang được dùng" nghĩa là đã có một server khác đang chạy: tắt nó đi, hoặc đổi `PORT=3001`.
- Vẫn có thể mở thẳng `frontend/index.html` (hoặc dùng Live Server) để xem nhanh mà không cần server.

### Deploy lên Render

1. Đẩy code lên GitHub.
2. Trên Render chọn **New → Blueprint**, rồi chọn repo. `render.yaml` đã đặt sẵn `DATA_SOURCE=static`, không cần khai báo biến nào khác.
3. Mỗi lần push, Render tự deploy lại.

> Gói Free của Render tự "ngủ" sau 15 phút không có truy cập. Lần mở đầu tiên sau đó mất khoảng 30–60 giây.

---

## Bật Supabase (khi có yêu cầu)

### Cho chính website này

1. Tạo project Supabase. Mở **SQL Editor**, chạy `supabase/schema.sql`.
2. Điền vào `backend/.env`: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `JWT_SECRET` (chuỗi ngẫu nhiên ≥ 32 ký tự).
3. Chép dữ liệu tĩnh hiện có (kèm ảnh) lên Supabase:
   ```bash
   cd backend
   npm run seed          # chỉ nạp vào bảng còn trống
   # npm run seed:force  # XOÁ dữ liệu cũ trên Supabase rồi nạp lại
   ```
4. Đổi `DATA_SOURCE=supabase` rồi chạy `npm run dev`, mở `http://localhost:3000/admin` để thử.
5. Trên Render: **Environment**, đổi `DATA_SOURCE=supabase` và thêm 5 biến ở bước 2. Production yêu cầu `JWT_SECRET` ≥ 32 ký tự và `ADMIN_PASSWORD` ≥ 10 ký tự.

Trang `/admin` cho phép sửa hồ sơ, ảnh đại diện, kinh nghiệm, học vấn, kỹ năng, và dự án (kéo thả nhiều ảnh, chọn ảnh bìa, sắp xếp). Cũng đọc được tin nhắn từ form liên hệ.

### Làm bản riêng cho khách hàng

Cùng một bộ code dùng được cho nhiều khách. Mỗi khách có **dữ liệu và server riêng**:

1. Tạo **project Supabase riêng** cho khách và chạy `schema.sql`.
2. Trên Render tạo **service mới** từ cùng repo (hoặc từ một nhánh `client/<ten-khach>` nếu khách cần đổi giao diện), với `DATA_SOURCE=supabase` và key Supabase của khách.
3. Đăng nhập `/admin` để nhập nội dung cho khách, hoặc sửa `cv-data.js` trên nhánh của khách rồi chạy `npm run seed`.

Nếu khách chỉ khác nội dung, không cần tạo nhánh: dùng chung `main`, mỗi service chỉ khác biến môi trường.

---

## Xuất CV PDF

Bấm **Xuất CV**, xem trước tờ A4, rồi chọn một trong hai:

- **Tải PDF**: tải ngay 1 file. File ở dạng ảnh nên chữ không copy được. Cần Internet.
- **In / Lưu PDF**: chọn *Lưu dưới dạng PDF*. Chữ sắc nét, copy được, link bấm được. Nhớ bật **Đồ họa nền** và đặt lề **Không có**.

## Bảo mật

- **Không bao giờ** điền key thật vào `.env.example`, vì file đó được commit lên Git. Giá trị thật chỉ để trong `backend/.env` hoặc trong Environment của Render.
- `SUPABASE_SERVICE_ROLE_KEY` có toàn quyền với database. Nếu lỡ lộ (push lên Git, gửi cho người khác), vào Supabase **Project Settings → API** để tạo key mới.
- Ở chế độ supabase, trình duyệt không gọi thẳng Supabase mà mọi thứ đi qua backend. Các bảng bật RLS và không có policy nào.
- Đăng nhập admin sai 10 lần sẽ bị khoá 15 phút. Form liên hệ giới hạn 5 lần / 15 phút. Ảnh upload được kiểm tra định dạng thật, tối đa 5MB.
