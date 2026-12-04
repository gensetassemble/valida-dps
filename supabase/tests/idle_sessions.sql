begin;
\ir fixtures/auth-session.inc
create extension if not exists pgtap with schema extensions;
set local search_path=public,extensions;
select plan(1);
create function pg_temp.idle_assert(ok boolean,msg text) returns void language plpgsql as $$
begin if ok is distinct from true then raise exception 'Idle session regression: %',msg;end if;end $$;
insert into auth.users(id) values('fc040000-0000-4000-8000-000000000001');
insert into public.profiles(id,branch_code,full_name,is_active)
values('fc040000-0000-4000-8000-000000000001','DPS','[CONTOH] Idle QA',true);
insert into public.user_role_assignments(profile_id,branch_code,role_code,grant_reason)
values('fc040000-0000-4000-8000-000000000001','DPS','hrga','[CONTOH] Idle session test');
insert into auth.sessions(id,user_id,created_at,updated_at,aal) values
('fc040000-0000-4000-8000-000000000002','fc040000-0000-4000-8000-000000000001',now(),now(),'aal1'),
('fc040000-0000-4000-8000-000000000003','fc040000-0000-4000-8000-000000000001',now(),now(),'aal1');
select pg_temp.set_session_actor('fc040000-0000-4000-8000-000000000001',true);
select pg_temp.set_session_claims('{"session_id":"fc040000-0000-4000-8000-000000000002"}',true);
set local role authenticated;
select pg_temp.idle_assert((public.valida_session_status(false)->>'active')::boolean,'fresh session allowed');
select pg_temp.idle_assert(private.actor_enabled(),'role gate accepts active session');
select set_config('test.initial_expiry',public.valida_session_status(false)->>'expires_at',true);
select pg_temp.idle_assert(public.valida_session_status(false)->>'expires_at'=current_setting('test.initial_expiry'),'background checks do not extend expiry');
reset role;
update private.web_session_activity set last_activity_at=statement_timestamp()-interval '2 hours'
where session_id='fc040000-0000-4000-8000-000000000002';
set local role authenticated;
select pg_temp.idle_assert(not (public.valida_session_status(false)->>'active')::boolean,'expired at two hours');
select pg_temp.idle_assert(not (public.valida_session_status(true)->>'active')::boolean,'heartbeat cannot revive expiry');
select pg_temp.idle_assert(not private.actor_enabled(),'RLS rejects expired JWT');
select pg_temp.idle_assert(not exists(select 1 from public.employee_directory),'business data unavailable after expiry');
select pg_temp.set_session_claims('{"session_id":"fc040000-0000-4000-8000-000000000003"}',true);
select pg_temp.idle_assert((public.valida_session_status(false)->>'active')::boolean,'same user second device unaffected');
select pg_temp.idle_assert((public.valida_session_status(true)->>'active')::boolean,'active interaction extends its own session');
select public.end_valida_session();
select pg_temp.idle_assert(not (public.valida_session_status(true)->>'active')::boolean,'local logout cannot be reversed');
reset role;
select pg_temp.idle_assert(not has_table_privilege('authenticated','private.web_session_activity','UPDATE'),'browser cannot write timestamps');
select pg_temp.idle_assert(not has_function_privilege('anon','public.valida_session_status(boolean)','EXECUTE'),'anonymous RPC denied');
select pass('Two-hour server idle policy and per-device session isolation');
select * from finish();
rollback;
