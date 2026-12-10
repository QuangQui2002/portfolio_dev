---
title: Chuyển portfolio từ HTML thuần sang Vue 3 + Vite
date: 2026-12-03
summary: Vì sao mình đổi website CV từ HTML/JS thuần sang Vue 3 + Vite + Vue Router, và cách giữ "một trang cuộn liền mạch" nhưng vẫn có URL rõ ràng cho từng phần.
tags: [Vue, Vite, Express]
lang: vi
draft: true
---

Website CV ban đầu của mình chỉ là một file `index.html`, vài file CSS và JavaScript thuần. Chạy được, nhưng càng thêm tính năng thì càng khó quản lý — và URL thì chỉ có `index.html#projects`.

## Mục tiêu

- Vẫn là **một trang cuộn liền mạch** như cũ.
- Nhưng mỗi phần có **đường dẫn riêng**: `/about`, `/skills`, `/projects`…
- Mỗi dự án có **link chia sẻ riêng**: `/projects/passbee`.

## Một trang, nhiều URL

Mọi route của trang chủ dùng chung một component. Khi đổi route, component tự cuộn tới đúng phần:

```js
const routes = SECTIONS.map((s) => ({
  path: s.path,
  component: HomeView,
  meta: { section: s.id },
}));
```

Chiều ngược lại — người dùng tự cuộn — thì dùng `IntersectionObserver` để biết phần nào đang hiển thị và cập nhật URL bằng `router.replace()` (không tạo thêm lịch sử, nên nút Back vẫn hoạt động tự nhiên).

## Ảnh tự nhận, không cần khai báo

Với Vite, `import.meta.glob` liệt kê sẵn mọi ảnh trong thư mục lúc build. Bỏ ảnh vào `src/assets/images/projects/<dự-án>/` là website tự hiện, tên file tuỳ ý.

## Kết quả

- Code chia thành component rõ ràng, mỗi phần của trang là một file.
- Build ra file tĩnh, có thể deploy lên Vercel hoặc chạy cùng server Express trên Render.
- Ảnh và JS có mã hash trong tên file nên được cache lâu dài.
