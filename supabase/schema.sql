-- =====================================================================
--  Portfolio CV — Supabase schema
--  Chạy toàn bộ file này trong Supabase Dashboard → SQL Editor → Run
--  (chạy lại nhiều lần vẫn an toàn)
-- =====================================================================

-- ---------- Hồ sơ (chỉ 1 dòng, id = 1) ----------
create table if not exists public.profile (
  id              smallint primary key default 1 check (id = 1),
  name            text not null default '',
  short_name      text not null default '',
  title           text not null default '',
  orientation     text not null default '',
  roles           text[] not null default '{}',
  intro           text not null default '',
  summary         text not null default '',
  avatar_url      text,
  avatar_path     text,
  birthday        text,
  phone           text not null default '',
  email           text not null default '',
  location        text not null default '',
  career_start    text not null default '2023-01',   -- dạng YYYY-MM
  github_username text not null default '',
  github_repos    integer not null default 0,
  links           jsonb not null default '[]'::jsonb, -- [{key,label,value,url,icon}]
  updated_at      timestamptz not null default now()
);

-- ---------- Kinh nghiệm ----------
create table if not exists public.experiences (
  id          bigint generated always as identity primary key,
  role        text not null,
  company     text not null default '',
  period      text not null default '',
  is_current  boolean not null default false,
  points      text[] not null default '{}',
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

-- ---------- Học vấn ----------
create table if not exists public.educations (
  id          bigint generated always as identity primary key,
  school      text not null,
  major       text not null default '',
  period      text not null default '',
  is_current  boolean not null default false,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

-- ---------- Nhóm kỹ năng ----------
create table if not exists public.skill_groups (
  id          bigint generated always as identity primary key,
  name        text not null,
  icon        text not null default 'fa-solid fa-code',
  description text not null default '',
  items       text[] not null default '{}',
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

-- ---------- Dự án ----------
create table if not exists public.projects (
  id          bigint generated always as identity primary key,
  name        text not null,
  slug        text not null unique,
  language    text not null default '',
  description text not null default '',
  highlights  text[] not null default '{}',
  tech        text[] not null default '{}',
  github      text not null default '',
  demo        text not null default '',
  in_cv       boolean not null default true,
  is_visible  boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

-- ---------- Ảnh dự án ----------
create table if not exists public.project_images (
  id          bigint generated always as identity primary key,
  project_id  bigint not null references public.projects(id) on delete cascade,
  url         text not null,
  path        text not null,          -- đường dẫn trong Storage (để xoá)
  is_cover    boolean not null default false,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists project_images_project_idx on public.project_images(project_id, sort_order);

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

-- ---------- Dự án: thông tin cho trang case study ----------
alter table public.projects add column if not exists role       text   not null default '';
alter table public.projects add column if not exists duration   text   not null default '';
alter table public.projects add column if not exists team       text   not null default '';
alter table public.projects add column if not exists problem    text   not null default '';
alter table public.projects add column if not exists solution   text   not null default '';
alter table public.projects add column if not exists challenges text[] not null default '{}';
alter table public.projects add column if not exists results    text[] not null default '{}';
alter table public.projects add column if not exists lessons    text[] not null default '{}';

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
  sort_order   integer not null default 0,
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
alter table public.profile        enable row level security;
alter table public.experiences    enable row level security;
alter table public.educations     enable row level security;
alter table public.skill_groups   enable row level security;
alter table public.projects       enable row level security;
alter table public.project_images enable row level security;
alter table public.messages       enable row level security;
alter table public.posts          enable row level security;
alter table public.guestbook      enable row level security;
alter table public.events         enable row level security;

-- Cấp quyền cho backend (service_role). Nhiều project Supabase KHÔNG tự cấp quyền cho bảng mới,
-- thiếu phần này backend sẽ báo "permission denied for table ...".
-- Không cấp gì cho anon / authenticated: trình duyệt không đọc được trực tiếp.
grant usage on schema public to service_role;
grant select, insert, update, delete on
  public.profile, public.experiences, public.educations, public.skill_groups,
  public.projects, public.project_images, public.messages,
  public.posts, public.guestbook, public.events
to service_role;

-- Dòng hồ sơ mặc định
insert into public.profile (id) values (1) on conflict (id) do nothing;

-- ---------- Storage: bucket ảnh công khai ----------
-- Ai cũng XEM được ảnh qua public URL; chỉ backend (service_role) được upload/xoá.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = true;
