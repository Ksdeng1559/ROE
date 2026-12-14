-- Proposal only. Apply via authorized migration workflow after review.
create sequence public.roe_prospect_number_seq;
create table public.roe_prospect_files(
 id uuid primary key default gen_random_uuid(),
 pfn text not null unique,
 data jsonb not null check(jsonb_typeof(data)='object'),
 identity_hash text not null unique,
 continuation_hash text not null,
 continuation_expires timestamptz not null default now()+interval '1 hour',
 consent_at timestamptz not null default now(),
 consent_version text not null default 'roe-prospect-consent-1',
 created_at timestamptz not null default now(),
 interested_at timestamptz,
 status text not null default 'registered' check(status in ('registered','diagnosis_requested','assessment_received','reviewed','consultation_booked','qualified','quoted','converted','nurture')),
 deal_id bigint references public.deals(id) on delete restrict
);
alter table public.roe_prospect_files enable row level security;
revoke all on public.roe_prospect_files from public,anon,authenticated;
revoke all on sequence public.roe_prospect_number_seq from public,anon,authenticated;
grant select,insert,update on public.roe_prospect_files to service_role;
grant usage on sequence public.roe_prospect_number_seq to service_role;
create function public.roe_prospect_register(p_data jsonb,p_token_hash text) returns text language plpgsql security invoker set search_path='' as $$
declare v_pfn text; v_identity text; v_seq text;
begin
 if p_token_hash !~ '^[0-9a-f]{64}$' or jsonb_typeof(p_data)<>'object' or octet_length(p_data::text)>16000 then raise exception 'invalid input'; end if;
 -- Exact canonical answer retry only. Do not merge businesses by unverified email/domain.
 v_identity:=encode(sha256(convert_to(p_data::text,'UTF8')),'hex');
 v_seq:=nextval('public.roe_prospect_number_seq'::regclass)::text;
 insert into public.roe_prospect_files(pfn,data,identity_hash,continuation_hash)
 values('KSAI-P-'||to_char(now() at time zone 'UTC','YYYYMM')||'-'||lpad(v_seq,greatest(5,length(v_seq)),'0'),p_data,v_identity,p_token_hash)
 on conflict(identity_hash) do update set continuation_hash=excluded.continuation_hash,continuation_expires=now()+interval '1 hour'
 returning pfn into v_pfn;
 return v_pfn;
end;$$;
create function public.roe_prospect_continue(p_pfn text,p_token_hash text) returns boolean language plpgsql security invoker set search_path='' as $$
begin
 update public.roe_prospect_files set interested_at=coalesce(interested_at,now()),status=case when status='registered' then 'diagnosis_requested' else status end where pfn=p_pfn and continuation_hash=p_token_hash and continuation_expires>now();
 return found;
end;$$;
revoke all on function public.roe_prospect_register(jsonb,text),public.roe_prospect_continue(text,text) from public,anon,authenticated;
grant execute on function public.roe_prospect_register(jsonb,text),public.roe_prospect_continue(text,text) to service_role;
