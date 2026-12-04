-- Preserve the uncapped layout of earlier drafts.
alter table public.portal_promotions add column if not exists poster_size text not null default 'fluid'
 check (poster_size in ('small','medium','large','fluid'));
