begin;
alter table public.consultation_orders add column if not exists marketing_opt_in_at timestamptz;
-- Payment finalization creates the client before it marks the booking paid.
create or replace function public.record_consultation_email_opt_in()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 update public.portal_customers set marketing_consent=true, updated_at=now()
 where lower(email)=lower(new.email) and not marketing_consent;
 return new;
end $$;
revoke all on function public.record_consultation_email_opt_in() from public,anon,authenticated;
drop trigger if exists consultation_email_opt_in on public.consultation_orders;
create trigger consultation_email_opt_in after update of status on public.consultation_orders
for each row when (new.status='paid' and old.status is distinct from 'paid' and new.marketing_opt_in_at is not null)
execute function public.record_consultation_email_opt_in();
commit;
