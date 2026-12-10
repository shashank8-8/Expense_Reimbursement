-- FinFlow Expense Reimbursement System - Supabase Schema
-- Paste this into your Supabase Dashboard -> SQL Editor -> New Query -> Run

create table if not exists public.expenses (
  id text primary key,
  title text not null,
  category text not null,
  amount numeric not null check (amount > 0),
  date text not null,
  notes text default '',
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected', 'Paid')),
  employee_name text not null default 'Shashank',
  employee_code text not null default 'EMP-1042',
  receipt_data_url text default '',
  receipt_name text default '',
  rejection_reason text default '',
  payment_ref text default '',
  paid_at text default '',
  created_at timestamptz not null default now()
);

-- Index for fast sorting by newest claims
create index if not exists expenses_created_at_idx on public.expenses (created_at desc);

-- Enable Row Level Security
alter table public.expenses enable row level security;

-- Demo policy: allows the frontend anon key to read/write all demo claims.
-- For production with Supabase Auth, replace `true` with `auth.uid() = user_id` checks.
drop policy if exists "Allow public demo access on expenses" on public.expenses;
create policy "Allow public demo access on expenses"
  on public.expenses
  for all
  to anon, authenticated
  using (true)
  with check (true);

grant usage on schema public to anon, authenticated;
grant all on table public.expenses to anon, authenticated;

-- Employees Directory Table
create table if not exists public.employees (
  id text primary key,
  name text not null,
  employee_code text not null unique,
  department text not null default 'Engineering',
  title text not null default 'Software Engineer',
  avatar_initials text not null,
  created_at timestamptz not null default now()
);

create index if not exists employees_created_at_idx on public.employees (created_at asc);

alter table public.employees enable row level security;

drop policy if exists "Allow public demo access on employees" on public.employees;
create policy "Allow public demo access on employees"
  on public.employees
  for all
  to anon, authenticated
  using (true)
  with check (true);

grant all on table public.employees to anon, authenticated;
