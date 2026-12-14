-- RASCUNHO PARA REVISÃO: NÃO EXECUTADO NA PRODUÇÃO
-- Painel proprietário read-only. Exige ativação individual e confirmada.
-- Nenhuma informação clínica ou identificador sensível é retornado.
begin;
create schema if not exists private;
create table if not exists private.owner_dashboard_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default false,
  granted_at timestamptz not null default now()
);
revoke all on private.owner_dashboard_access from public, anon, authenticated;
create or replace function public.owner_dashboard_overview()
returns jsonb language plpgsql security definer
set search_path = ''
as $$
declare v_uid uuid := (select auth.uid()); v_result jsonb;
begin
  if v_uid is null or not exists (
    select 1 from private.owner_dashboard_access where user_id=v_uid and enabled
  ) then
    raise exception 'Acesso restrito ao proprietário' using errcode='42501';
  end if;
  select jsonb_build_object(
    'totals', jsonb_build_object(
      'users', (select count(*) from auth.users),
      'profiles', (select count(*) from public.profiles),
      'children', (select count(*) from public.children),
      'vaccinations', (select count(*) from public.vaccination_records)
    ),
    'users', coalesce((
      select jsonb_agg(row_data order by created_at desc)
      from (
        select p.created_at, jsonb_build_object(
          'id',p.user_id,'name',p.full_name,'email',p.email,
          'created_at',p.created_at,
          'children_count',(select count(*) from public.child_guardians g where g.user_id=p.user_id),
          'activity_count',(select count(*) from public.audit_log a where coalesce(a.user_id,a.actor_id_snapshot)=p.user_id)
        ) as row_data
        from public.profiles p
        order by p.created_at desc limit 100
      ) u
    ),'[]'::jsonb)
  ) into v_result;
  return v_result;
end $$;
revoke all on function public.owner_dashboard_overview() from public, anon;
grant execute on function public.owner_dashboard_overview() to authenticated;

create or replace function public.owner_dashboard_user_activity(p_user_id uuid)
returns jsonb language plpgsql security definer
set search_path = ''
as $$
declare v_uid uuid := (select auth.uid());
begin
  if v_uid is null or not exists (
    select 1 from private.owner_dashboard_access where user_id=v_uid and enabled
  ) then
    raise exception 'Acesso restrito ao proprietário' using errcode='42501';
  end if;
  return jsonb_build_object('activities',coalesce((
    select jsonb_agg(jsonb_build_object(
      'action',a.action,'date',a.created_at,'entity_type',a.entity_type
    ) order by a.created_at desc)
    from (select action,created_at,entity_type from public.audit_log
      where coalesce(user_id,actor_id_snapshot)=p_user_id
      order by created_at desc limit 40) a
  ),'[]'::jsonb));
end $$;
revoke all on function public.owner_dashboard_user_activity(uuid) from public, anon;
grant execute on function public.owner_dashboard_user_activity(uuid) to authenticated;
-- Segurança: NÃO inserir usuário em owner_dashboard_access até confirmar a identidade.
commit;

-- CONTA EXCLUSIVA CONFIRMADA PELO PROPRIETÁRIO EM 14/12/2026:
-- guilhermeserpa1010@gmail.com
-- Após homologar a RPC e confirmar a identidade no Google OAuth, executar
-- separadamente a ativação abaixo com acesso administrativo:
-- insert into private.owner_dashboard_access(user_id,enabled)
-- select id,true from auth.users
-- where lower(email)='guilhermeserpa1010@gmail.com'
-- on conflict(user_id) do update set enabled=excluded.enabled;
-- Não conceder acesso a guilhermeserpa2607@gmail.com só por ser dono da organização.
