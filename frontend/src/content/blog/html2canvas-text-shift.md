---
title: Sửa lỗi chữ bị lệch khi xuất PDF bằng html2canvas
date: 2026-12-04
summary: File PDF tải về có chữ lệch khỏi icon và khung viền. Nguyên nhân nằm ở một dòng CSS rất quen thuộc — img { display: block }.
tags: [CSS, PDF, Debugging]
lang: vi
draft: true
---

Website CV của mình có nút **Tải PDF**, dùng `html2pdf.js` (bên trong là `html2canvas`) để chụp tờ CV thành file PDF. Bản xem trước trên web hiển thị đúng, nhưng file tải về thì mọi dòng chữ đều bị **lệch xuống vài pixel**: icon không thẳng hàng với tiêu đề, chữ trong các ô ngày tháng tụt xuống đáy.

## Tìm nguyên nhân

`html2canvas` không dùng engine của trình duyệt để vẽ chữ, mà tự vẽ lên canvas. Để biết đặt chữ ở đâu, nó đo **đường cơ sở (baseline)** của font bằng cách tạo tạm một thẻ `div` gắn vào `body`, bên trong có một đoạn chữ mẫu và **một ảnh 1×1 px** — rồi lấy vị trí của ảnh làm mốc.

Trong khi đó, CSS reset của website có dòng rất phổ biến:

```css
img { max-width: 100%; display: block; }
```

Ảnh đo bị đẩy xuống dòng riêng → `html2canvas` tưởng baseline thấp hơn thực tế → vẽ mọi chữ thấp xuống.

## Cách sửa

Chỉ cần cho ảnh đo đó quay lại nằm cùng dòng với chữ:

```css
/* div tạm của html2canvas được gắn thẳng vào body */
body > div > img { display: inline; }
```

Các ảnh khác trên website không bị ảnh hưởng vì chúng không nằm ở vị trí đó.

## Bài học

- Lỗi hiển thị "chỉ xảy ra khi xuất file" thường do thư viện **tự tính toán lại** thứ mà trình duyệt vốn làm đúng.
- Kiểm tra bằng cách tự động hoá: cho trình duyệt headless bấm nút, lấy file PDF, chuyển thành ảnh rồi so sánh trước/sau.
