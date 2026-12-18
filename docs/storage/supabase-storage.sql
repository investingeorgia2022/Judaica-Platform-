-- KedushaVault Production Supabase Storage Buckets & Row-Level Security (RLS)
-- Apply inside Supabase SQL Editor. Never expose service_role keys in client builds.

-- 1. Create Public Catalog Bucket (Store Logos, Banners, Product Photos, Campaign Covers)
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

-- 2. Create Private Protected Vault Bucket (Certificate Scans, Dispute Evidence, Manuscripts)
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

-- 3. RLS Policies for kedushavault-public
-- Public read access for catalog assets
create policy "Public read access for KedushaVault catalog media"
on storage.objects for select
using (bucket_id = 'kedushavault-public');

-- Authenticated store owners can upload strictly under their own {auth.uid()}/ folder
create policy "Authenticated users upload own public store media"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'kedushavault-public'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Authenticated users update own public store media"
on storage.objects for update
to authenticated
using (
  bucket_id = 'kedushavault-public'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Authenticated users delete own public store media"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'kedushavault-public'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- 4. RLS Policies for kedushavault-private
-- Only owner (or Beis Din arbitrator role via custom JWT claim) can read/write private scans
create policy "Owners read own private KedushaVault scans"
on storage.objects for select
to authenticated
using (
  bucket_id = 'kedushavault-private'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or (auth.jwt() ->> 'role') = 'kedushavault_arbitrator'
  )
);

create policy "Owners upload own private KedushaVault scans"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'kedushavault-private'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Owners delete own private KedushaVault scans"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'kedushavault-private'
  and (storage.foldername(name))[1] = auth.uid()::text
);
