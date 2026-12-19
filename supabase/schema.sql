-- =====================================================================
-- ZENTROX Portfolio — Supabase Database Schema, RLS & Storage Policies
-- Run this in your Supabase SQL Editor (Dashboard -> SQL Editor -> New query)
-- =====================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- 1. Admin Users allowlist (references auth.users)
-- After creating your admin user in Authentication -> Users, add their UID:
--   insert into public.admin_users (user_id, email) values ('<YOUR-USER-UUID>', 'admin@zentrox.studio');
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
  );
$$;

create policy "Admins can view admin list"
  on public.admin_users for select
  using (auth.uid() = user_id or public.is_admin());

-- 2. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

create policy "Public can read categories"
  on public.categories for select
  using (true);

create policy "Admins can manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Portfolio Projects / Videos
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  brand_name text not null default '',
  description text not null default '',
  category_slugs text[] not null default '{}',
  aspect_ratio text not null default '9:16' check (aspect_ratio in ('9:16', '16:9')),
  video_url text not null default '',
  video_storage_path text not null default '',
  thumbnail_url text not null default '',
  thumbnail_storage_path text not null default '',
  duration text not null default '',
  is_featured boolean not null default false,
  is_published boolean not null default true,
  display_order integer not null default 0,
  creative_angle text not null default '',
  deliverables text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;

create policy "Public can view published projects"
  on public.projects for select
  using (is_published = true or public.is_admin());

create policy "Admins can insert projects"
  on public.projects for insert
  with check (public.is_admin());

create policy "Admins can update projects"
  on public.projects for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete projects"
  on public.projects for delete
  using (public.is_admin());

-- 4. Additional Videos per Project (multi-video project support)
create table if not exists public.project_videos (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  label text not null default 'Variation',
  video_url text not null,
  video_storage_path text not null default '',
  thumbnail_url text not null default '',
  aspect_ratio text not null default '9:16' check (aspect_ratio in ('9:16', '16:9')),
  duration text not null default '',
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.project_videos enable row level security;

create policy "Public can view videos of published projects"
  on public.project_videos for select
  using (
    public.is_admin() or exists (
      select 1 from public.projects p
      where p.id = project_id and p.is_published = true
    )
  );

create policy "Admins can manage project videos"
  on public.project_videos for all
  using (public.is_admin())
  with check (public.is_admin());

-- 5. Contact Inquiries
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text not null,
  email text not null,
  whatsapp text not null default '',
  website_or_instagram text not null default '',
  creative_type text not null,
  budget text not null default '',
  details text not null,
  status text not null default 'new' check (status in ('new', 'reviewing', 'replied', 'archived')),
  notes text not null default '',
  created_at timestamptz not null default now()
);

alter table public.inquiries enable row level security;

create policy "Anyone can submit an inquiry"
  on public.inquiries for insert
  with check (true);

create policy "Only admins can read inquiries"
  on public.inquiries for select
  using (public.is_admin());

create policy "Only admins can update inquiries"
  on public.inquiries for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Only admins can delete inquiries"
  on public.inquiries for delete
  using (public.is_admin());

-- 6. Editable Site Settings (budget tiers, social links, WhatsApp)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  budget_options jsonb not null default '["Under $1,000","$1,000 – $2,500","$2,500 – $5,000","$5,000 – $10,000","$10,000+","Flexible / Let''s discuss"]'::jsonb,
  whatsapp_number text not null default '15550192834',
  whatsapp_message text not null default 'Hi ZENTROX, I would like to discuss a creative project for my brand.',
  email text not null default 'zentrox0205@gmail.com',
  instagram_url text not null default 'https://www.instagram.com/zentrox0205/',
  linkedin_url text not null default 'https://linkedin.com/company/zentrox-studio',
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

create policy "Admins can update site settings"
  on public.site_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- Seed default settings
insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- Seed default categories
insert into public.categories (name, slug, display_order) values
  ('UGC Ads', 'ugc-ads', 1),
  ('AI Commercials', 'ai-commercials', 2),
  ('Product Videos', 'product-videos', 3),
  ('Beauty & Skincare', 'beauty-skincare', 4),
  ('Lifestyle', 'lifestyle', 5),
  ('Food & Beverage', 'food-beverage', 6)
on conflict (slug) do nothing;

-- 7. Auto-update updated_at trigger
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
  before update on public.projects
  for each row execute function public.handle_updated_at();

-- 8. Storage Bucket & Policies (portfolio-media)
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

create policy "Public can read portfolio media"
  on storage.objects for select
  using (bucket_id = 'portfolio-media');

create policy "Admins can upload portfolio media"
  on storage.objects for insert
  with check (bucket_id = 'portfolio-media' and public.is_admin());

create policy "Admins can update portfolio media"
  on storage.objects for update
  using (bucket_id = 'portfolio-media' and public.is_admin())
  with check (bucket_id = 'portfolio-media' and public.is_admin());

create policy "Admins can delete portfolio media"
  on storage.objects for delete
  using (bucket_id = 'portfolio-media' and public.is_admin());
