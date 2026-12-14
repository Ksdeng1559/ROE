-- Review and apply through the authorized migration workflow; not applied.
begin;
create table public.client_intakes (
 id uuid primary key default gen_random_uuid(),
 fingerprint text not null unique check(fingerprint ~ '^[0-9a-f]{64}$'),
 answers jsonb not null check(jsonb_typeof(answers)='object'),
 markdown text not null check(octet_length(markdown)<=65536),
 requirements_reviewed boolean not null check(requirements_reviewed),
 consent_at timestamptz not null default now(),
 consent_version text not null default 'roe-intake-consent-1',
 received_at timestamptz not null default now(),
 status text not null default 'received' check(status in ('received','needs_review','matched','notion_synced','exception')),
 deal_id bigint references public.deals(id) on delete restrict,
 notion_page_id uuid unique
);
alter table public.client_intakes enable row level security;
revoke all on public.client_intakes from public,anon,authenticated;
grant select,insert,update on public.client_intakes to service_role;
create function public.roe_receive_intake(p_fingerprint text,p_answers jsonb,p_markdown text,p_reviewed boolean) returns uuid language plpgsql security invoker set search_path='' as $$
declare v_id uuid;
begin
 insert into public.client_intakes(fingerprint,answers,markdown,requirements_reviewed) values(p_fingerprint,p_answers,p_markdown,p_reviewed) on conflict(fingerprint) do nothing returning id into v_id;
 if v_id is null then select id into v_id from public.client_intakes where fingerprint=p_fingerprint; end if;
 return v_id;
end;$$;
revoke all on function public.roe_receive_intake(text,jsonb,text,boolean) from public,anon,authenticated;
grant execute on function public.roe_receive_intake(text,jsonb,text,boolean) to service_role;
commit;
