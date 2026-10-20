create table if not exists private.push_delivery_claims (
 subscription_id uuid not null,
 dedupe_key text not null,
 claimed_at timestamptz not null default now(),
 primary key(subscription_id,dedupe_key)
);
revoke all on private.push_delivery_claims from public,anon,authenticated;
grant select,insert,delete on private.push_delivery_claims to service_role;
create or replace function public.claim_push_delivery_once(p_subscription_id uuid,p_dedupe_key text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
 if p_subscription_id is null or nullif(p_dedupe_key,'') is null then return false; end if;
 insert into private.push_delivery_claims(subscription_id,dedupe_key)
 values(p_subscription_id,p_dedupe_key)
 on conflict do nothing;
 return found;
end; $$;
create or replace function public.release_failed_push_claim(p_subscription_id uuid,p_dedupe_key text)
returns void language sql security definer set search_path = '' as $$
 delete from private.push_delivery_claims where subscription_id=p_subscription_id and dedupe_key=p_dedupe_key;
$$;
revoke all on function public.claim_push_delivery_once(uuid,text) from public,anon,authenticated;
revoke all on function public.release_failed_push_claim(uuid,text) from public,anon,authenticated;
grant execute on function public.claim_push_delivery_once(uuid,text) to service_role;
grant execute on function public.release_failed_push_claim(uuid,text) to service_role;
