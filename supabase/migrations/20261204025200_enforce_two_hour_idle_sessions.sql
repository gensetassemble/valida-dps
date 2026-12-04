-- Activity is per Auth session/device. No tokens, passwords, or browser clocks
-- are stored or trusted. Background token refreshes never extend this timeout.
create table private.web_session_activity (
  session_id uuid primary key references auth.sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  last_activity_at timestamptz not null,
  ended_at timestamptz
);
alter table private.web_session_activity enable row level security;
revoke all on private.web_session_activity from public, anon, authenticated;
create index web_session_activity_user_idx on private.web_session_activity(user_id);

-- Existing sessions receive a single rollout grace period. Future sessions
-- start at their Auth creation time, not at the first API request.
insert into private.web_session_activity(session_id,user_id,last_activity_at)
select id,user_id,statement_timestamp() from auth.sessions
where not_after is null or not_after > statement_timestamp();

create function private.web_session_active() returns boolean
language sql stable security definer set search_path='' as $$
  select exists (
    select 1 from auth.sessions s
    left join private.web_session_activity a on a.session_id=s.id and a.user_id=s.user_id
    where s.id=(select nullif(auth.jwt()->>'session_id','')::uuid) and s.user_id=(select auth.uid())
      and (s.not_after is null or s.not_after > statement_timestamp())
      and a.ended_at is null
      and coalesce(a.last_activity_at,s.created_at) > statement_timestamp()-interval '2 hours'
  );
$$;
revoke all on function private.web_session_active() from public,anon;
grant execute on function private.web_session_active() to authenticated;

create function private.check_web_session(touch_activity boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare s auth.sessions; a private.web_session_activity; checked_at timestamptz:=clock_timestamp();
begin
  if auth.uid() is null then return jsonb_build_object('active',false); end if;
  select * into s from auth.sessions
    where id=nullif(auth.jwt()->>'session_id','')::uuid and user_id=auth.uid();
  if s.id is null or (s.not_after is not null and s.not_after<=checked_at) then
    return jsonb_build_object('active',false);
  end if;
  insert into private.web_session_activity(session_id,user_id,last_activity_at)
    values(s.id,s.user_id,s.created_at) on conflict(session_id) do nothing;
  if touch_activity then
    -- An expired or explicitly ended session can never be revived by activity.
    update private.web_session_activity set last_activity_at=checked_at
      where session_id=s.id and user_id=s.user_id and ended_at is null
        and last_activity_at>checked_at-interval '2 hours';
  end if;
  select * into a from private.web_session_activity where session_id=s.id and user_id=s.user_id;
  if a.ended_at is not null or a.last_activity_at<=checked_at-interval '2 hours' then
    return jsonb_build_object('active',false);
  end if;
  return jsonb_build_object('active',true,'expires_at',a.last_activity_at+interval '2 hours',
    'session_id',s.id,'server_time',checked_at);
end $$;
revoke all on function private.check_web_session(boolean) from public,anon;
grant execute on function private.check_web_session(boolean) to authenticated;

create function public.valida_session_status(touch_activity boolean default false) returns jsonb
language sql security invoker set search_path='' as $$
  select private.check_web_session(touch_activity);
$$;
revoke all on function public.valida_session_status(boolean) from public,anon;
grant execute on function public.valida_session_status(boolean) to authenticated;

create function private.end_web_session() returns void
language sql security definer set search_path='' as $$
  update private.web_session_activity set ended_at=clock_timestamp()
  where session_id=(select nullif(auth.jwt()->>'session_id','')::uuid) and user_id=(select auth.uid());
$$;
revoke all on function private.end_web_session() from public,anon;
grant execute on function private.end_web_session() to authenticated;
create function public.end_valida_session() returns void
language sql security invoker set search_path='' as $$ select private.end_web_session(); $$;
revoke all on function public.end_valida_session() from public,anon;
grant execute on function public.end_valida_session() to authenticated;

-- All existing role/branch policies retain their rules and now reject expired
-- sessions, including a JWT that Supabase has automatically refreshed.
create or replace function private.actor_enabled() returns boolean
language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and private.web_session_active()
 and not exists(select 1 from private.bulk_initial_passwords x where x.profile_id=auth.uid())
 and exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_active and p.retired_at is null
 and not exists(select 1 from public.employee_directory e where e.id=p.employee_id and e.branch_code=p.branch_code and e.employment_status='inactive'));
$$;
