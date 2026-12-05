-- วางทั้งไฟล์นี้ใน Supabase > SQL Editor แล้วกด Run

create table if not exists public.jobs (
  id            uuid primary key default gen_random_uuid(),
  job_date      date not null default ((now() at time zone 'Asia/Bangkok')::date),
  brand         text not null,
  plate         text not null,
  plate_key     text not null,          -- ทะเบียนที่ตัดช่องว่าง/ขีดแล้ว ใช้ค้นหา
  province      text,
  customer_name text,
  phone         text,
  note          text,
  created_at    timestamptz not null default now()
);
create index if not exists jobs_date_idx  on public.jobs (job_date desc);
create index if not exists jobs_plate_idx on public.jobs (plate_key);

create table if not exists public.job_items (
  id         uuid primary key default gen_random_uuid(),
  job_id     uuid not null references public.jobs(id) on delete cascade,
  name       text not null default '',
  cost       numeric(12,2) not null default 0,   -- ต้นทุน
  price      numeric(12,2) not null default 0,   -- ราคาสุทธิ (ที่เก็บลูกค้า)
  note       text,
  sort       int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists job_items_job_idx on public.job_items (job_id);

create table if not exists public.expenses (
  id           uuid primary key default gen_random_uuid(),
  expense_date date not null default ((now() at time zone 'Asia/Bangkok')::date),
  category     text not null default 'อื่นๆ',
  amount       numeric(12,2) not null,
  note         text,
  created_at   timestamptz not null default now()
);
create index if not exists expenses_date_idx on public.expenses (expense_date desc);

-- เปิด RLS ไว้โดยไม่สร้าง policy = ใช้ anon key เข้าถึงไม่ได้เลย
-- เว็บเข้าถึงข้อมูลผ่าน service_role key ฝั่งเซิร์ฟเวอร์เท่านั้น
alter table public.jobs      enable row level security;
alter table public.job_items enable row level security;
alter table public.expenses  enable row level security;
