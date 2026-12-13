-- Silver memberships and one-time Bronze gift codes.
-- Admin issuance is restricted to the existing Whiplash admin account and trusted app_metadata.

alter table public.profiles drop constraint if exists profiles_plan_tier_check;
alter table public.profiles add constraint profiles_plan_tier_check
  check (plan_tier = any (array['free','bronze','silver']::text[]));
alter table public.profiles drop constraint if exists profiles_plan_source_check;
alter table public.profiles add constraint profiles_plan_source_check
  check (plan_source = any (array['free','code','silver_code','gift_code']::text[]));

-- Membership fields can only be changed by trusted database functions, not direct profile updates.
revoke update on table public.profiles from authenticated;
grant update (username, display_name, bio, avatar_url, banner_url, is_public, updated_at)
  on table public.profiles to authenticated;

create table if not exists public.whiplash_silver_codes (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  code_hint text not null,
  is_active boolean not null default true,
  created_by uuid not null references auth.users(id),
  redeemed_by uuid references auth.users(id) on delete set null,
  redeemed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.whiplash_silver_codes enable row level security;
revoke all on table public.whiplash_silver_codes from anon, authenticated;

create table if not exists public.whiplash_bronze_gift_codes (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  code_hint text not null,
  created_by uuid not null references auth.users(id),
  redeemed_by uuid references auth.users(id) on delete set null,
  redeemed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.whiplash_bronze_gift_codes enable row level security;
revoke all on table public.whiplash_bronze_gift_codes from anon, authenticated;

create or replace function public.issue_whiplash_silver_code()
returns text language plpgsql security definer
set search_path = public, extensions, pg_temp
as $$
declare v_user_id uuid := auth.uid(); v_code text;
begin
  if v_user_id is null then raise exception 'Sign in required.' using errcode='28000'; end if;
  if v_user_id <> 'e48c6245-9844-4f4c-83ee-eadc08ba19f1'::uuid
     and coalesce(auth.jwt() -> 'app_metadata' ->> 'is_whiplash_admin','false') <> 'true' then
    raise exception 'Only Whiplash admins can issue Silver codes.' using errcode='42501';
  end if;
  v_code := 'WSIL-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,24));
  insert into public.whiplash_silver_codes(code_hash,code_hint,created_by)
  values (encode(extensions.digest(upper(v_code),'sha256'),'hex'), right(v_code,4), v_user_id);
  return v_code;
end; $$;

create or replace function public.redeem_whiplash_silver_code(p_code text)
returns table(plan_tier text, expires_at timestamptz)
language plpgsql security definer
set search_path = public, extensions, pg_temp
as $$
declare v_user_id uuid:=auth.uid(); v_code public.whiplash_silver_codes%rowtype;
 v_existing_tier text; v_existing_expiry timestamptz; v_expiry timestamptz;
begin
 if v_user_id is null then raise exception 'Sign in to redeem a Silver code.' using errcode='28000'; end if;
 if p_code is null or length(trim(p_code))<8 or length(trim(p_code))>64 then raise exception 'Enter a valid Silver code.' using errcode='22023'; end if;
 select * into v_code from public.whiplash_silver_codes
 where code_hash=encode(extensions.digest(upper(trim(p_code)),'sha256'),'hex')
 and is_active=true and redeemed_by is null for update;
 if not found then raise exception 'That Silver code is invalid, inactive or already claimed.' using errcode='23505'; end if;
 select p.plan_tier,p.plan_expires_at into v_existing_tier,v_existing_expiry
 from public.profiles p where p.id=v_user_id for update;
 if not found then raise exception 'Your player profile could not be found.' using errcode='P0002'; end if;
 v_expiry:=case when v_existing_tier='silver' and v_existing_expiry>now()
 then v_existing_expiry+interval '1 month' else greatest(coalesce(v_existing_expiry,now()),now())+interval '1 month' end;
 update public.whiplash_silver_codes set redeemed_by=v_user_id,redeemed_at=now() where id=v_code.id and redeemed_by is null;
 if not found then raise exception 'That Silver code has already been claimed.' using errcode='23505'; end if;
 update public.profiles set plan_tier='silver',plan_source='silver_code',plan_claimed_at=now(),
 plan_expires_at=v_expiry,plan_cancelled_at=null,updated_at=now() where id=v_user_id;
 return query select 'silver'::text,v_expiry;
end; $$;

create or replace function public.generate_whiplash_bronze_gift_code()
returns text language plpgsql security definer
set search_path = public, extensions, pg_temp
as $$
declare v_user_id uuid:=auth.uid(); v_tier text; v_expiry timestamptz; v_code text;
begin
 if v_user_id is null then raise exception 'Sign in to generate a gift code.' using errcode='28000'; end if;
 select p.plan_tier,p.plan_expires_at into v_tier,v_expiry
 from public.profiles p where p.id=v_user_id for update;
 if not found or v_tier<>'silver' or v_expiry is null or v_expiry<=now() then
   raise exception 'An active Silver membership is required to generate a Bronze gift code.' using errcode='42501';
 end if;
 v_code:='WBRG-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,24));
 insert into public.whiplash_bronze_gift_codes(code_hash,code_hint,created_by)
 values (encode(extensions.digest(upper(v_code),'sha256'),'hex'),right(v_code,4),v_user_id);
 return v_code;
end; $$;

create or replace function public.redeem_whiplash_bronze_gift_code(p_code text)
returns table(plan_tier text, expires_at timestamptz)
language plpgsql security definer
set search_path = public, extensions, pg_temp
as $$
declare v_user_id uuid:=auth.uid(); v_code public.whiplash_bronze_gift_codes%rowtype;
 v_existing_tier text; v_existing_expiry timestamptz; v_expiry timestamptz;
begin
 if v_user_id is null then raise exception 'Sign in to redeem a Bronze gift code.' using errcode='28000'; end if;
 if p_code is null or length(trim(p_code))<8 or length(trim(p_code))>64 then raise exception 'Enter a valid Bronze gift code.' using errcode='22023'; end if;
 select * into v_code from public.whiplash_bronze_gift_codes
 where code_hash=encode(extensions.digest(upper(trim(p_code)),'sha256'),'hex') for update;
 if not found or v_code.redeemed_by is not null then raise exception 'That gift code is invalid or has already been claimed.' using errcode='23505'; end if;
 select p.plan_tier,p.plan_expires_at into v_existing_tier,v_existing_expiry
 from public.profiles p where p.id=v_user_id for update;
 if not found then raise exception 'Your player profile could not be found.' using errcode='P0002'; end if;
 if v_existing_tier='silver' and v_existing_expiry>now() then raise exception 'Your Silver membership is already active; this Bronze gift code cannot be applied yet.' using errcode='22023'; end if;
 v_expiry:=case when v_existing_tier='bronze' and v_existing_expiry>now()
 then v_existing_expiry+interval '7 days' else now()+interval '7 days' end;
 update public.whiplash_bronze_gift_codes set redeemed_by=v_user_id,redeemed_at=now() where id=v_code.id and redeemed_by is null;
 if not found then raise exception 'That gift code has already been claimed.' using errcode='23505'; end if;
 update public.profiles set plan_tier='bronze',plan_source='gift_code',plan_claimed_at=now(),
 plan_expires_at=v_expiry,plan_cancelled_at=null,updated_at=now() where id=v_user_id;
 return query select 'bronze'::text,v_expiry;
end; $$;

create or replace function public.redeem_whiplash_plan_code(p_code text)
returns table(plan_tier text,discount_percent integer,online_play boolean,expires_at timestamptz)
language plpgsql security definer
set search_path = public, extensions, pg_temp
as $$
declare v_user_id uuid:=auth.uid(); v_code public.whiplash_plan_codes%rowtype;
 v_expiry timestamptz; v_existing_expiry timestamptz; v_existing_tier text;
begin
 if v_user_id is null then raise exception 'Sign in to redeem a Whiplash Bronze code.' using errcode='28000'; end if;
 if p_code is null or length(trim(p_code))<8 or length(trim(p_code))>64 then raise exception 'Enter a valid Whiplash plan code.' using errcode='22023'; end if;
 select * into v_code from public.whiplash_plan_codes
 where code_hash=encode(extensions.digest(upper(trim(p_code)),'sha256'),'hex') and is_active=true for update;
 if not found or v_code.redeemed_by is not null then raise exception 'That code is invalid, inactive or has already been claimed.' using errcode='23505'; end if;
 select p.plan_tier,p.plan_expires_at into v_existing_tier,v_existing_expiry
 from public.profiles p where p.id=v_user_id for update;
 if not found then raise exception 'Your player profile could not be found.' using errcode='P0002'; end if;
 if v_existing_tier='silver' and v_existing_expiry>now() then raise exception 'Your Silver membership is already active.' using errcode='22023'; end if;
 v_expiry:=case when v_existing_tier='bronze' and v_existing_expiry>now()
 then v_existing_expiry+interval '1 month' else now()+interval '1 month' end;
 update public.whiplash_plan_codes set redeemed_by=v_user_id,redeemed_at=now() where id=v_code.id and redeemed_by is null;
 if not found then raise exception 'That code has already been claimed.' using errcode='23505'; end if;
 update public.profiles set plan_tier='bronze',plan_source='code',plan_claimed_at=now(),
 plan_expires_at=v_expiry,plan_cancelled_at=null,updated_at=now() where id=v_user_id;
 return query select 'bronze'::text,10,true,v_expiry;
end; $$;

create or replace function public.cancel_whiplash_plan()
returns table(plan_tier text,plan_expires_at timestamptz,plan_cancelled_at timestamptz)
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare v_user_id uuid:=auth.uid(); v_expiry timestamptz; v_cancelled timestamptz;
begin
 if v_user_id is null then raise exception 'Sign in to manage your Whiplash plan.' using errcode='28000'; end if;
 update public.profiles p set plan_tier='free',plan_source='free',plan_cancelled_at=now(),
 plan_expires_at=now(),updated_at=now() where p.id=v_user_id
 returning p.plan_expires_at,p.plan_cancelled_at into v_expiry,v_cancelled;
 if not found then raise exception 'Your player profile could not be found.' using errcode='P0002'; end if;
 return query select 'free'::text,v_expiry,v_cancelled;
end; $$;

-- Keep SECURITY DEFINER implementations outside PostgREST's exposed public schema.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

alter function public.issue_whiplash_silver_code() set schema private;
alter function public.redeem_whiplash_silver_code(text) set schema private;
alter function public.generate_whiplash_bronze_gift_code() set schema private;
alter function public.redeem_whiplash_bronze_gift_code(text) set schema private;
alter function public.redeem_whiplash_plan_code(text) set schema private;
alter function public.cancel_whiplash_plan() set schema private;

revoke all on function private.issue_whiplash_silver_code() from public, anon;
revoke all on function private.redeem_whiplash_silver_code(text) from public, anon;
revoke all on function private.generate_whiplash_bronze_gift_code() from public, anon;
revoke all on function private.redeem_whiplash_bronze_gift_code(text) from public, anon;
revoke all on function private.redeem_whiplash_plan_code(text) from public, anon;
revoke all on function private.cancel_whiplash_plan() from public, anon;
grant execute on function private.issue_whiplash_silver_code() to authenticated;
grant execute on function private.redeem_whiplash_silver_code(text) to authenticated;
grant execute on function private.generate_whiplash_bronze_gift_code() to authenticated;
grant execute on function private.redeem_whiplash_bronze_gift_code(text) to authenticated;
grant execute on function private.redeem_whiplash_plan_code(text) to authenticated;
grant execute on function private.cancel_whiplash_plan() to authenticated;

create or replace function public.issue_whiplash_silver_code()
returns text language sql security invoker
set search_path=public,private,extensions,pg_temp
as $$ select private.issue_whiplash_silver_code(); $$;
create or replace function public.redeem_whiplash_silver_code(p_code text)
returns table(plan_tier text,expires_at timestamptz)
language sql security invoker
set search_path=public,private,extensions,pg_temp
as $$ select * from private.redeem_whiplash_silver_code(p_code); $$;
create or replace function public.generate_whiplash_bronze_gift_code()
returns text language sql security invoker
set search_path=public,private,extensions,pg_temp
as $$ select private.generate_whiplash_bronze_gift_code(); $$;
create or replace function public.redeem_whiplash_bronze_gift_code(p_code text)
returns table(plan_tier text,expires_at timestamptz)
language sql security invoker
set search_path=public,private,extensions,pg_temp
as $$ select * from private.redeem_whiplash_bronze_gift_code(p_code); $$;
create or replace function public.redeem_whiplash_plan_code(p_code text)
returns table(plan_tier text,discount_percent integer,online_play boolean,expires_at timestamptz)
language sql security invoker
set search_path=public,private,extensions,pg_temp
as $$ select * from private.redeem_whiplash_plan_code(p_code); $$;
create or replace function public.cancel_whiplash_plan()
returns table(plan_tier text,plan_expires_at timestamptz,plan_cancelled_at timestamptz)
language sql security invoker
set search_path=public,private,pg_temp
as $$ select * from private.cancel_whiplash_plan(); $$;

revoke all on function public.issue_whiplash_silver_code() from public, anon;
revoke all on function public.redeem_whiplash_silver_code(text) from public, anon;
revoke all on function public.generate_whiplash_bronze_gift_code() from public, anon;
revoke all on function public.redeem_whiplash_bronze_gift_code(text) from public, anon;
revoke all on function public.redeem_whiplash_plan_code(text) from public, anon;
revoke all on function public.cancel_whiplash_plan() from public, anon;
grant execute on function public.issue_whiplash_silver_code() to authenticated;
grant execute on function public.redeem_whiplash_silver_code(text) to authenticated;
grant execute on function public.generate_whiplash_bronze_gift_code() to authenticated;
grant execute on function public.redeem_whiplash_bronze_gift_code(text) to authenticated;
grant execute on function public.redeem_whiplash_plan_code(text) to authenticated;
grant execute on function public.cancel_whiplash_plan() to authenticated;
