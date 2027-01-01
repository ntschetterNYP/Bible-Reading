-- Profiles: one row per signed-up user, created automatically.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) between 1 and 40),
  timezone text not null default 'America/New_York',
  reminders_enabled boolean not null default false,
  share_progress boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "update own profile" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- One row per completed day. day_key is 'MM-DD'; the plan itself lives in the app.
create table public.reading_progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  plan_year smallint not null,
  day_key text not null check (day_key ~ '^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'),
  completed_at timestamptz not null default now(),
  primary key (user_id, plan_year, day_key)
);
alter table public.reading_progress enable row level security;

create policy "read own progress" on public.reading_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own progress" on public.reading_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "remove own progress" on public.reading_progress
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Sign-in email throttle. Only the server (service role) touches this.
create table public.login_requests (
  id bigint generated always as identity primary key,
  email text not null,
  ip text,
  created_at timestamptz not null default now()
);
alter table public.login_requests enable row level security;
create index login_requests_email_idx on public.login_requests (email, created_at);
create index login_requests_ip_idx on public.login_requests (ip, created_at);

-- Progress of everyone who opted in to sharing. Exposes display names only.
create function public.group_progress(p_year int)
returns table (is_me boolean, display_name text, day_keys text[])
language sql stable security definer set search_path = '' as $$
  select p.id = (select auth.uid()),
         p.display_name,
         coalesce(array_agg(r.day_key) filter (where r.day_key is not null), '{}')
  from public.profiles p
  left join public.reading_progress r on r.user_id = p.id and r.plan_year = p_year
  where p.share_progress and p.display_name is not null and (select auth.uid()) is not null
  group by p.id
$$;
revoke execute on function public.group_progress(int) from public, anon;
grant execute on function public.group_progress(int) to authenticated;
