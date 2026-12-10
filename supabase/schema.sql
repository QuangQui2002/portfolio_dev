-- =====================================================================
--  Portfolio — Supabase schema: blog, tin nhắn, sổ lưu bút, thống kê
--  (nội dung CV nằm ở frontend/src/data/cv-data.js, không lưu trong database)
--  Chạy toàn bộ file này trong Supabase Dashboard → SQL Editor → Run
--  (chạy lại nhiều lần vẫn an toàn)
-- =====================================================================

-- ---------- Tin nhắn liên hệ ----------
create table if not exists public.messages (
  id          bigint generated always as identity primary key,
  name        text not null,
  email       text not null,
  message     text not null,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Tin nhắn: phân biệt liên hệ / yêu cầu báo giá, kèm thông tin thêm (dịch vụ, ngân sách…)
alter table public.messages add column if not exists type text not null default 'contact';
alter table public.messages add column if not exists meta jsonb not null default '{}'::jsonb;

-- ---------- Bài viết blog (đăng từ trang quản trị) ----------
create table if not exists public.posts (
  id           bigint generated always as identity primary key,
  title        text not null,
  slug         text not null unique,
  summary      text not null default '',
  content      text not null default '',      -- Markdown
  tags         text[] not null default '{}',
  cover        text not null default '',
  lang         text not null default 'vi',
  published    boolean not null default false,
  published_at timestamptz,
  created_at   timestamptz not null default now()
);

-- ---------- Sổ lưu bút (đăng nhập GitHub) ----------
create table if not exists public.guestbook (
  id          bigint generated always as identity primary key,
  github_id   text not null,
  username    text not null,
  name        text not null default '',
  avatar      text not null default '',
  message     text not null,
  is_hidden   boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ---------- Thống kê truy cập (không lưu IP, không cookie) ----------
create table if not exists public.events (
  id          bigint generated always as identity primary key,
  type        text not null,                  -- view | cv_download | cv_print | chat | quote
  path        text not null default '/',
  ref         text not null default '',       -- tên miền trang giới thiệu
  created_at  timestamptz not null default now()
);
create index if not exists events_created_idx on public.events(created_at);

-- ---------- Bảo mật ----------
-- Bật RLS và KHÔNG tạo policy nào: chỉ backend (dùng service_role key) đọc/ghi được.
-- Trình duyệt không bao giờ truy cập Supabase trực tiếp.
alter table public.messages       enable row level security;
alter table public.posts          enable row level security;
alter table public.guestbook      enable row level security;
alter table public.events         enable row level security;

-- Cấp quyền cho backend (service_role). Nhiều project Supabase KHÔNG tự cấp quyền cho bảng mới,
-- thiếu phần này backend sẽ báo "permission denied for table ...".
-- Không cấp gì cho anon / authenticated: trình duyệt không đọc được trực tiếp.
grant usage on schema public to service_role;
grant select, insert, update, delete on
  public.messages, public.posts, public.guestbook, public.events
to service_role;

-- ---------- Storage: ảnh trong bài viết blog ----------
-- Ai cũng XEM được ảnh qua public URL; chỉ backend (service_role) được upload/xoá.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = true;
