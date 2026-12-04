begin;
alter table public.portal_promotions add column if not exists media jsonb not null default '[]'::jsonb;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('email-media','email-media',true,4000000,array['application/pdf','image/jpeg','image/png','image/gif'])
on conflict (id) do nothing;

drop policy if exists email_media_admin_upload on storage.objects;
create policy email_media_admin_upload on storage.objects for insert to authenticated
with check (bucket_id = 'email-media' and public.techniq_is_admin());
commit;
