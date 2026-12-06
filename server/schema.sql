-- KPI-only project. All browser operations run under the end user's JWT and RLS.
create table public.kpi_documents (
  owner_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('scenario','task','review','check','kpi_config','kpi_actual','simulation_task')),
  document_id text not null check (length(document_id) between 1 and 180),
  payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=1500000),
  revision bigint not null default 1 check (revision>0),
  updated_at timestamptz not null default now(),
  primary key(owner_id,kind,document_id)
);
alter table public.kpi_documents enable row level security;
alter table public.kpi_documents force row level security;
revoke all on public.kpi_documents from public,anon;
grant select,insert,update on public.kpi_documents to authenticated;
create policy kpi_read_own on public.kpi_documents for select to authenticated using ((select auth.uid())=owner_id and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false));
create policy kpi_insert_own on public.kpi_documents for insert to authenticated with check ((select auth.uid())=owner_id and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false));
create policy kpi_update_own on public.kpi_documents for update to authenticated using ((select auth.uid())=owner_id and kind<>'scenario' and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false)) with check ((select auth.uid())=owner_id and kind<>'scenario' and not coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false));
create function public.kpi_document_guard() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if TG_OP='UPDATE' then
  if NEW.owner_id<>OLD.owner_id or NEW.kind<>OLD.kind or NEW.document_id<>OLD.document_id then raise exception 'KPI_ID_IMMUTABLE'; end if;
  if OLD.kind='scenario' then raise exception 'KPI_SCENARIO_IMMUTABLE'; end if;
  if NEW.revision<>OLD.revision+1 then raise exception 'KPI_REVISION_REQUIRED'; end if;
  NEW.updated_at=clock_timestamp();
 else NEW.revision=1; NEW.updated_at=clock_timestamp();
 end if;
 if NEW.kind='scenario' and (coalesce(NEW.payload->>'id','')<>NEW.document_id or coalesce(NEW.payload->>'version','')<>'1' or coalesce(jsonb_typeof(NEW.payload->'projections'),'')<>'array') then raise exception 'KPI_SCENARIO_INVALID'; end if;
 return NEW;
end $$;
revoke all on function public.kpi_document_guard() from public,anon,authenticated;
create trigger kpi_document_guard before insert or update on public.kpi_documents for each row execute function public.kpi_document_guard();
create function public.kpi_put_document(p_kind text,p_id text,p_payload jsonb,p_expected_revision bigint)
returns setof public.kpi_documents language plpgsql security invoker set search_path='' as $$
declare who uuid:=auth.uid(); current_row public.kpi_documents;
begin
 if who is null or coalesce(((select auth.jwt())->>'is_anonymous')::boolean,false) then raise exception 'KPI_LOGIN_REQUIRED' using errcode='42501'; end if;
 if p_expected_revision<0 or p_expected_revision is null then raise exception 'KPI_REVISION_REQUIRED'; end if;
 if p_kind='scenario' then
  select * into current_row from public.kpi_documents where owner_id=who and kind=p_kind and document_id=p_id;
 else
  select * into current_row from public.kpi_documents where owner_id=who and kind=p_kind and document_id=p_id for update;
 end if;
 if found then
  if current_row.payload=p_payload then return next current_row; return; end if;
  if current_row.kind='scenario' or current_row.revision<>p_expected_revision then raise exception 'KPI_CONFLICT' using detail=p_kind||':'||p_id; end if;
  update public.kpi_documents set payload=p_payload,revision=revision+1 where owner_id=who and kind=p_kind and document_id=p_id returning * into current_row;
  return next current_row; return;
 end if;
 if p_expected_revision<>0 then raise exception 'KPI_CONFLICT' using detail=p_kind||':'||p_id; end if;
 insert into public.kpi_documents(owner_id,kind,document_id,payload) values(who,p_kind,p_id,p_payload) on conflict do nothing returning * into current_row;
 if not found then
  select * into current_row from public.kpi_documents where owner_id=who and kind=p_kind and document_id=p_id;
  if current_row.payload<>p_payload then raise exception 'KPI_CONFLICT' using detail=p_kind||':'||p_id; end if;
 end if;
 return next current_row;
end $$;
revoke all on function public.kpi_put_document(text,text,jsonb,bigint) from public,anon;
grant execute on function public.kpi_put_document(text,text,jsonb,bigint) to authenticated;
