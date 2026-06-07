-- websitebuilder schema
-- Run this in the Supabase SQL editor (or via the Supabase CLI) for a fresh project.

create extension if not exists "uuid-ossp";

-- profiles: 1:1 with auth.users, holds app-level user data
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  plan text not null default 'free',
  created_at timestamptz not null default now()
);

-- sites: each user can own many
create table public.sites (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  subdomain text not null unique,
  template_id text not null,
  content jsonb not null default '{}'::jsonb,
  custom_domain text unique,
  custom_domain_verified boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index sites_owner_idx on public.sites(owner_id);
create index sites_subdomain_idx on public.sites(subdomain);
create index sites_custom_domain_idx on public.sites(custom_domain);

-- assets: uploaded images keyed to a site
create table public.assets (
  id uuid primary key default uuid_generate_v4(),
  site_id uuid not null references public.sites(id) on delete cascade,
  storage_path text not null,
  kind text not null default 'image',
  created_at timestamptz not null default now()
);

create index assets_site_idx on public.assets(site_id);

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger sites_set_updated_at
before update on public.sites
for each row execute procedure public.set_updated_at();

-- handle_new_user: create a profile row when an auth.users row is inserted
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.sites enable row level security;
alter table public.assets enable row level security;

-- profiles: a user can read+update their own row
create policy "profiles: self read" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles: self update" on public.profiles
  for update using (auth.uid() = id);

-- sites: owner-only CRUD
create policy "sites: owner select" on public.sites
  for select using (auth.uid() = owner_id);
create policy "sites: owner insert" on public.sites
  for insert with check (auth.uid() = owner_id);
create policy "sites: owner update" on public.sites
  for update using (auth.uid() = owner_id);
create policy "sites: owner delete" on public.sites
  for delete using (auth.uid() = owner_id);

-- assets: owner-only CRUD, joined via sites.owner_id
create policy "assets: owner select" on public.assets
  for select using (
    exists (select 1 from public.sites s where s.id = site_id and s.owner_id = auth.uid())
  );
create policy "assets: owner insert" on public.assets
  for insert with check (
    exists (select 1 from public.sites s where s.id = site_id and s.owner_id = auth.uid())
  );
create policy "assets: owner delete" on public.assets
  for delete using (
    exists (select 1 from public.sites s where s.id = site_id and s.owner_id = auth.uid())
  );

-- Public storage bucket for site images
insert into storage.buckets (id, name, public)
values ('site-assets', 'site-assets', true)
on conflict (id) do nothing;

-- Storage policies: any authenticated user can upload to their own folder (path starts with their user id),
-- everyone can read (bucket is public).
create policy "site-assets: public read" on storage.objects
  for select using (bucket_id = 'site-assets');

create policy "site-assets: owner write" on storage.objects
  for insert with check (
    bucket_id = 'site-assets'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "site-assets: owner delete" on storage.objects
  for delete using (
    bucket_id = 'site-assets'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
