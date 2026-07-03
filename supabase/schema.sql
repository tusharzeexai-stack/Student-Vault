-- Supabase Database Schema Setup for Student Vault

-- 1. Profiles Table
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text,
  school text,
  updated_at timestamp with time zone default now()
);

-- 2. Subjects Table
create table public.subjects (
  id text default gen_random_uuid()::text primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  code text not null,
  color text not null,
  created_at timestamp with time zone default now()
);

-- 3. Notes Table
create table public.notes (
  id text default gen_random_uuid()::text primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  content text not null,
  subject_id text references public.subjects on delete set null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- 4. Certificates Table
create table public.certificates (
  id text default gen_random_uuid()::text primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  issuer text not null,
  issue_date date not null,
  category text not null,
  verified boolean default true,
  file_size text,
  created_at timestamp with time zone default now()
);

-- 5. Courses Table
create table public.courses (
  id text default gen_random_uuid()::text primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  code text not null,
  credits integer not null,
  grade text,
  semester text not null,
  status text not null,
  created_at timestamp with time zone default now()
);

-- 6. Assignments Table
create table public.assignments (
  id text default gen_random_uuid()::text primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  course_id text references public.courses on delete set null,
  due_date timestamp with time zone not null,
  status text not null,
  created_at timestamp with time zone default now()
);

-- 7. Activities Table
create table public.activities (
  id text default gen_random_uuid()::text primary key,
  user_id uuid references auth.users on delete cascade not null,
  type text not null,
  title text not null,
  detail text not null,
  time_ago text not null,
  timestamp bigint not null,
  created_at timestamp with time zone default now()
);

-- 8. Marksheet Records Table
create table public.marksheet_records (
  id text default gen_random_uuid()::text primary key,
  user_id uuid references auth.users on delete cascade not null,
  semester text not null,
  course_name text not null,
  course_code text not null,
  grade text not null,
  marks integer not null,
  credits integer not null,
  created_at timestamp with time zone default now()
);

-- 9. Personal Documents Table
create table public.personal_documents (
  id text default gen_random_uuid()::text primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  category text not null,
  upload_date date not null,
  file_size text not null,
  file_type text not null,
  status text not null,
  description text,
  created_at timestamp with time zone default now()
);

-- 10. Study Progress Table
create table public.study_progress (
  id text default gen_random_uuid()::text primary key,
  user_id uuid references auth.users on delete cascade not null,
  day text not null,
  hours numeric not null,
  completed_tasks integer not null,
  created_at timestamp with time zone default now()
);

-- Enable Row Level Security (RLS) for all tables
alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.notes enable row level security;
alter table public.certificates enable row level security;
alter table public.courses enable row level security;
alter table public.assignments enable row level security;
alter table public.activities enable row level security;
alter table public.marksheet_records enable row level security;
alter table public.personal_documents enable row level security;
alter table public.study_progress enable row level security;

-- Setup Row Level Security Policies
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

create policy "Users can manage own subjects" on public.subjects for all using (auth.uid() = user_id);
create policy "Users can manage own notes" on public.notes for all using (auth.uid() = user_id);
create policy "Users can manage own certificates" on public.certificates for all using (auth.uid() = user_id);
create policy "Users can manage own courses" on public.courses for all using (auth.uid() = user_id);
create policy "Users can manage own assignments" on public.assignments for all using (auth.uid() = user_id);
create policy "Users can manage own activities" on public.activities for all using (auth.uid() = user_id);
create policy "Users can manage own marksheet records" on public.marksheet_records for all using (auth.uid() = user_id);
create policy "Users can manage own documents" on public.personal_documents for all using (auth.uid() = user_id);
create policy "Users can manage own study progress" on public.study_progress for all using (auth.uid() = user_id);

-- Profile creation trigger from Supabase Auth
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, school)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'New Student'),
    coalesce(new.raw_user_meta_data->>'school', 'Default University')
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
