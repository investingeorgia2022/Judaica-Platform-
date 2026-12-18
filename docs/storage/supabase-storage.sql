-- KedushaVault Production Supabase Storage Buckets, Row-Level Security (RLS) & Media Metadata
-- Apply inside Supabase SQL Editor. Never expose service_role keys in client builds.

-- 1. Create Public Catalog Bucket (Store Logos, Banners, Product Photos, Campaign Covers)
-- Note: bucket public=true serves individual unguessable object URLs without exposing anonymous bucket listing on storage.objects.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'kedushavault-public',
  'kedushavault-public',
  true,
  5242880, -- 5 MB max compressed upload
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 2. Create Private Protected Vault Bucket (Certificate Scans, Dispute Evidence, Manuscripts, Heirloom Media)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'kedushavault-private',
  'kedushavault-private',
  false,
  10485760, -- 10 MB max
  array['image/webp', 'image/jpeg', 'image/png', 'application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 3. RLS Policies for kedushavault-public (Owner-scoped storage.objects; no broad anonymous SELECT listing)
create policy "Owners select own public store media"
on storage.objects for select
to authenticated
using (
  bucket_id = 'kedushavault-public'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
);

create policy "Authenticated users upload own public store media"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'kedushavault-public'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
);

create policy "Authenticated users update own public store media"
on storage.objects for update
to authenticated
using (
  bucket_id = 'kedushavault-public'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
)
with check (
  bucket_id = 'kedushavault-public'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
);

create policy "Authenticated users delete own public store media"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'kedushavault-public'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
);

-- 4. RLS Policies for kedushavault-private
-- Only owner (or Beis Din arbitrator role via custom JWT claim) can read/manage private scans
create policy "Owners read own private KedushaVault scans"
on storage.objects for select
to authenticated
using (
  bucket_id = 'kedushavault-private'
  and (
    (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
    or (select auth.jwt() ->> 'role') = 'kedushavault_arbitrator'
  )
);

create policy "Owners upload own private KedushaVault scans"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'kedushavault-private'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
);

create policy "Owners update own private KedushaVault scans"
on storage.objects for update
to authenticated
using (
  bucket_id = 'kedushavault-private'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
)
with check (
  bucket_id = 'kedushavault-private'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
);

create policy "Owners delete own private KedushaVault scans"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'kedushavault-private'
  and (storage.foldername(name))[1] = (select auth.jwt() ->> 'sub')
);

-- 5. Media Assets Metadata Table & Row-Level Security
create table if not exists public.media_assets (
  id text primary key,
  owner_uid text not null default (select auth.jwt() ->> 'sub'),
  owner_store_id text,
  purpose text not null,
  visibility text not null check (visibility in ('public', 'private')),
  provider text not null default 'supabase',
  bucket text not null,
  storage_path text not null,
  public_url text,
  mime_type text not null,
  original_size_bytes bigint not null check (original_size_bytes >= 0),
  compressed_size_bytes bigint not null check (compressed_size_bytes >= 0),
  width integer,
  height integer,
  sha256 text not null,
  caption text not null default '',
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.media_assets enable row level security;

create policy "Public catalog media metadata is readable"
on public.media_assets for select
using (
  visibility = 'public'
);

create policy "Owners and arbitrators read own private media metadata"
on public.media_assets for select
to authenticated
using (
  owner_uid = (select auth.jwt() ->> 'sub')
  or (
    visibility = 'private'
    and (select auth.jwt() ->> 'role') = 'kedushavault_arbitrator'
  )
);

create policy "Owners insert own media metadata"
on public.media_assets for insert
to authenticated
with check (
  owner_uid = (select auth.jwt() ->> 'sub')
);

create policy "Owners update own media metadata"
on public.media_assets for update
to authenticated
using (
  owner_uid = (select auth.jwt() ->> 'sub')
)
with check (
  owner_uid = (select auth.jwt() ->> 'sub')
);

create policy "Owners delete own media metadata"
on public.media_assets for delete
to authenticated
using (
  owner_uid = (select auth.jwt() ->> 'sub')
);
