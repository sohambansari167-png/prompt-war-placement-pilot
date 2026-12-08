create table if not exists public.students (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null check (char_length(btrim(full_name)) between 2 and 80),
  college_name text not null check (char_length(btrim(college_name)) between 2 and 120),
  branch text not null check (branch in (
    'Computer Science',
    'Information Technology',
    'Electronics & ENTC',
    'Electrical Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Other'
  )),
  graduation_year integer not null check (graduation_year between 2020 and 2100),
  cgpa numeric check (cgpa is null or cgpa between 0 and 10),
  target_role_ids text[] not null check (cardinality(target_role_ids) between 1 and 3),
  preferred_locations text[] not null default '{}',
  weekly_study_hours smallint not null check (weekly_study_hours between 1 and 40),
  resume_url text not null default '',
  linkedin_url text not null default '',
  github_url text not null default '',
  skill_ratings jsonb not null default '{}'::jsonb check (jsonb_typeof(skill_ratings) = 'object'),
  profile_complete boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.students enable row level security;

drop policy if exists "Students can read their own profile" on public.students;
create policy "Students can read their own profile"
  on public.students for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Students can create their own profile" on public.students;
create policy "Students can create their own profile"
  on public.students for insert to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Students can update their own profile" on public.students;
create policy "Students can update their own profile"
  on public.students for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

revoke all on public.students from anon;
grant select, insert, update on public.students to authenticated;
