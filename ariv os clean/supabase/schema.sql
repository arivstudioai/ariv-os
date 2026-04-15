-- Run this in Supabase SQL Editor

-- TASKS TABLE
create table if not exists tasks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  content text not null,
  priority text check (priority in ('high', 'medium', 'low')) not null default 'medium',
  status text check (status in ('pending', 'completed')) not null default 'pending',
  date date not null default current_date,
  created_at timestamptz default now()
);

-- DAILY LOGS TABLE
create table if not exists daily_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null default current_date,
  revenue_generated numeric(10,2) default 0,
  notes text default '',
  created_at timestamptz default now(),
  unique(user_id, date)
);

-- ROW LEVEL SECURITY
alter table tasks enable row level security;
alter table daily_logs enable row level security;

-- POLICIES: users can only see/edit their own data
create policy "Users can manage their own tasks"
  on tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can manage their own logs"
  on daily_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- INDEXES for performance
create index if not exists tasks_user_date on tasks(user_id, date);
create index if not exists logs_user_date on daily_logs(user_id, date);
