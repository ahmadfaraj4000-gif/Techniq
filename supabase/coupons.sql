begin;
create table if not exists public.store_coupons (
 id uuid primary key default gen_random_uuid(), name text not null check(length(trim(name)) between 1 and 80),
 code text not null unique check(code ~ '^[A-Z0-9-]{3,64}$'), kind text not null check(kind in ('percent','amount')),
 value numeric(10,2) not null check(value>0 and (kind<>'percent' or value<=100)),
 starts_on date not null, ends_on date not null check(ends_on>=starts_on),
 customer_id uuid references public.portal_customers(id) on delete cascade,
 birthday_year integer, delivery text check(delivery in ('pending','sending','submitted','review','skipped')),
 check((customer_id is null and birthday_year is null and delivery is null) or
       (customer_id is not null and birthday_year is not null and delivery is not null)),
 unique(customer_id,birthday_year)
);
alter table public.store_coupons enable row level security;
revoke all on public.store_coupons from anon,authenticated;
grant select,insert on public.store_coupons to authenticated;
create policy admin_read_coupons on public.store_coupons for select to authenticated using(public.techniq_is_admin());
create policy admin_create_manual on public.store_coupons for insert to authenticated with check(public.techniq_is_admin() and customer_id is null);
create or replace view public.client_birthdays with (security_invoker=true) as
 select distinct on(c.id) c.id,c.name,c.marketing_consent,extract(month from i.dob)::int as month,extract(day from i.dob)::int as day
 from public.portal_customers c join public.client_intake_forms i on i.customer_id=c.id or (i.customer_id is null and lower(trim(i.email))=lower(trim(c.email)))
 where i.dob is not null order by c.id,i.created_at desc,i.id desc;
revoke all on public.client_birthdays from anon,public;
grant select on public.client_birthdays to authenticated,service_role;
create function public.claim_birthday_email() returns setof public.store_coupons language plpgsql set search_path=public as $$
declare today date:=(now() at time zone 'America/New_York')::date;
begin
 insert into store_coupons(name,code,kind,value,starts_on,ends_on,customer_id,birthday_year,delivery)
 select 'Birthday gift','BDAY-'||upper(replace(gen_random_uuid()::text,'-','')),'percent',10,today,today+13,id,extract(year from today),'pending'
 from client_birthdays where marketing_consent and month=extract(month from today) and
 (day=extract(day from today) or (day=29 and month=2 and today+1=make_date(extract(year from today)::int,3,1)))
 on conflict(customer_id,birthday_year) do nothing;
 return query update store_coupons set delivery='sending' where id=(select id from store_coupons where delivery='pending' and ends_on>=today order by starts_on,id for update skip locked limit 1) returning *;
end $$;
create table public.discount_links(link_id text primary key, expires_at timestamptz not null, consultation_id uuid);
alter table public.discount_links enable row level security;
revoke all on public.discount_links from public,anon,authenticated;
create function public.checkout_coupon(p_code text,p_email text) returns table(id uuid,kind text,value numeric,expires_at timestamptz) language sql stable set search_path=public as $$
 select c.id,c.kind,c.value,(c.ends_on+1)::timestamp at time zone 'America/New_York'
 from store_coupons c left join portal_customers p on p.id=c.customer_id
 where c.code=upper(trim(p_code)) and (now() at time zone 'America/New_York')::date between c.starts_on and c.ends_on
 and (c.customer_id is null or lower(trim(p.email))=lower(trim(p_email)))
$$;
create table public.email_allowance_holds(id uuid primary key, quantity int not null check(quantity between 1 and 300), balance_after int not null,created_at timestamptz default now());
alter table public.email_allowance_holds enable row level security;
revoke all on public.email_allowance_holds from public,anon,authenticated;
create function public.reserve_email_allowance(p_id uuid,p_count int,p_credits int) returns integer language plpgsql set search_path=public as $$
declare available int;
begin
 perform pg_advisory_xact_lock(868425);
 delete from email_allowance_holds where created_at < now()-interval '24 hours';
 -- A rolling day is conservative if Brevo's account endpoint is unavailable.
 select greatest(0,least(p_credits,300
   - (select coalesce(sum(quantity),0) from email_allowance_holds)
   - (select coalesce(sum(recipient_count),0) from promotion_sends s where s.created_at>=now()-interval '24 hours' and s.state in ('sent','sending','unknown') and not exists(select from email_allowance_holds h where h.id=s.id))
   - (select count(*) from notification_jobs where kind in ('consultation_email','consultation_receipt_email','consultation_intake_email','product_thank_you','product_replenishment') and sent_at>=now()-interval '24 hours'),
   (select min(balance_after) from email_allowance_holds where created_at>=now()-interval '10 minutes'))) into available;
 if p_count=0 then return available; end if;
 if p_count>available then return -1; end if;
 insert into email_allowance_holds(id,quantity,balance_after) values(p_id,p_count,available-p_count);
 return available-p_count;
end $$;
revoke all on function public.claim_birthday_email(),public.checkout_coupon(text,text),public.reserve_email_allowance(uuid,int,int) from public,anon,authenticated;
grant execute on function public.claim_birthday_email(),public.checkout_coupon(text,text),public.reserve_email_allowance(uuid,int,int) to service_role;
grant all on public.store_coupons,public.discount_links,public.email_allowance_holds to service_role;
commit;
