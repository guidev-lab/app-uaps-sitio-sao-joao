CREATE OR REPLACE FUNCTION public.get_due_push_jobs(p_date date DEFAULT CURRENT_DATE)
 RETURNS TABLE(user_id uuid, child_id uuid, child_name text, vaccine_code text, vaccine_name text, dose text, expected_date date, notification_type text, title text, body text, url text, dedupe_key text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'private'
AS $function$
with base_schedule as (
  select cg.user_id, c.id child_id, c.full_name child_name,
    vc.code vaccine_code, vc.name vaccine_name, vc.dose,
    private.calculate_vaccine_expected_date(c.id,vc.code) expected_date,
    coalesce(p.notify_day_before,true) notify_day_before,
    coalesce(p.notify_today,true) notify_today,
    coalesce(p.notify_late_weekly,true) notify_late_weekly,
    case
      when vc.max_age_exclusive_months is not null
        then (c.birth_date + make_interval(months=>vc.max_age_exclusive_months))::date - 1
      when vc.max_age_months is not null
        then private.vaccine_limit_date(c.birth_date,vc.max_age_months,vc.max_age_days)
      else null
    end max_valid_date
  from public.child_guardians cg
  join public.children c on c.id=cg.child_id
  join public.profiles p on p.user_id=cg.user_id
  cross join public.vaccine_catalog vc
  left join public.vaccination_records vr on vr.child_id=c.id and vr.vaccine_code=vc.code
  left join public.child_covid_schedule ccs on ccs.child_id=c.id
  where vc.active=true
    and coalesce(vr.status,'')<>'realizada'
    and (vc.code<>'covid3' or ccs.product='comirnaty')
    and not (
      vc.code='influenza2'
      and exists(
        select 1
        from public.influenza_seasons s
        where s.active=true
          and public.next_uaps_business_day(s.start_date)<=p_date
          and s.start_date >= (c.birth_date + interval '6 months')::date
          and s.start_date < (c.birth_date + interval '6 years')::date
          and exists(
            select 1
            from public.vaccination_records prior_vr
            where prior_vr.child_id=c.id
              and prior_vr.vaccine_code in ('influenza1','influenza2')
              and prior_vr.status='realizada'
              and (
                (prior_vr.application_date is not null and prior_vr.application_date < s.start_date)
                or
                (prior_vr.application_date is null and prior_vr.created_at::date < s.start_date)
              )
          )
      )
    )
),
base_eligible as (
  select * from base_schedule
  where expected_date is not null
    and (max_valid_date is null or p_date<=max_valid_date)
),
influenza_annual_schedule as (
  select
    cg.user_id,
    c.id child_id,
    c.full_name child_name,
    ('influenza-annual-'||s.season_year::text) vaccine_code,
    'Influenza' vaccine_name,
    ('Dose anual '||s.season_year::text) dose,
    public.next_uaps_business_day(s.start_date) expected_date,
    coalesce(p.notify_day_before,true) notify_day_before,
    coalesce(p.notify_today,true) notify_today,
    coalesce(p.notify_late_weekly,true) notify_late_weekly,
    (c.birth_date + interval '6 years')::date - 1 max_valid_date
  from public.child_guardians cg
  join public.children c on c.id=cg.child_id
  join public.profiles p on p.user_id=cg.user_id
  join public.influenza_seasons s on s.active=true
  left join public.influenza_annual_records ar
    on ar.child_id=c.id and ar.season_year=s.season_year
  where ar.id is null
    and s.start_date >= (c.birth_date + interval '6 months')::date
    and s.start_date < (c.birth_date + interval '6 years')::date
    and exists(
      select 1
      from public.vaccination_records vr
      where vr.child_id=c.id
        and vr.vaccine_code in ('influenza1','influenza2')
        and vr.status='realizada'
        and (
          (vr.application_date is not null and vr.application_date < s.start_date)
          or
          (vr.application_date is null and vr.created_at::date < s.start_date)
        )
      union all
      select 1
      from public.influenza_annual_records prior
      where prior.child_id=c.id and prior.season_year<s.season_year
    )
),
schedule as (
  select * from base_eligible
  union all
  select * from influenza_annual_schedule where p_date<=max_valid_date
),
jobs as (
  select s.*,'tomorrow'::text notification_type
  from schedule s
  where s.notify_day_before and s.expected_date=p_date+1

  union all

  select s.*,'today_08'::text notification_type
  from schedule s
  where s.notify_today and s.expected_date=p_date

  union all

  select s.*,'today_14'::text notification_type
  from schedule s
  where s.notify_today and s.expected_date=p_date

  union all

  select s.*,'late'::text notification_type
  from schedule s
  where s.notify_late_weekly
    and s.expected_date<p_date
    and (
      (p_date-s.expected_date)=1
      or ((p_date-s.expected_date)>1 and ((p_date-s.expected_date)-1)%7=0)
    )
)
, grouped as (
  select user_id,child_id,notification_type,min(expected_date) expected_date,
         min(vaccine_code) vaccine_code,
         count(*) vaccine_count,
         string_agg(vaccine_name||' — '||dose, ', ' order by vaccine_name,dose) vaccines
  from jobs
  group by user_id,child_id,notification_type
)
select
  g.user_id,g.child_id,null::text as child_name,
  g.vaccine_code,
  'Vacinas previstas'::text as vaccine_name,
  g.vaccine_count::text||' dose(s)' as dose,
  g.expected_date,g.notification_type,
  case g.notification_type when 'tomorrow' then 'Vacinação amanhã'
    when 'today_08' then 'Vacinação prevista para hoje'
    when 'today_14' then 'Lembrete de vacinação'
    else 'Vacinação pendente' end as title,
  case g.notification_type
    when 'tomorrow' then 'Há '||g.vaccine_count||' dose(s) prevista(s) para amanhã. Confira os detalhes no aplicativo.'
    when 'today_08' then 'Há '||g.vaccine_count||' dose(s) prevista(s) para hoje. Confira o calendário.'
    when 'today_14' then 'Lembrete: ainda há '||g.vaccine_count||' dose(s) prevista(s) para hoje. Confira o aplicativo.'
    else 'Há '||g.vaccine_count||' dose(s) pendente(s). Consulte o calendário vacinal.' end as body,
  '/?notification='||g.notification_type||'&child='||g.child_id::text as url,
  'vaccine-group:'||g.user_id::text||':'||g.child_id::text||':'||g.notification_type||':'||p_date::text as dedupe_key
from grouped g;
$function$
