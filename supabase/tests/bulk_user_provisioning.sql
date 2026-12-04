begin;
\ir fixtures/auth-session.inc

-- Privileged fixtures sign in with email and password only.
select pg_temp.set_session_claims('{"aal":"aal1"}',true);
create extension if not exists pgtap with schema extensions;
set local search_path=public,extensions;
select plan(1);
create function pg_temp.check_true(v boolean) returns void language plpgsql as $$begin if v is distinct from true then raise exception 'Profile identity assertion failed';end if;end $$;
insert into auth.users(id,email) values('ef100000-0000-4000-8000-000000000001','admin.profile.qa@example.invalid'),('ef100000-0000-4000-8000-000000000002','staff.profile.qa@example.invalid');
insert into public.employee_directory(id,branch_code,full_name,npp,employment_status,verification_status,is_active) values('ef200000-0000-4000-8000-000000000001','DPS','[CONTOH] Profile QA','99381','active','verified',true);
insert into public.employee_directory(id,branch_code,full_name,npp,employment_status,verification_status,is_active) values('ef200000-0000-4000-8000-000000000002','DPS','[CONTOH] Admin QA','99382','active','verified',true);
insert into public.profiles(id,employee_id,branch_code,full_name,is_active,activated_at) values('ef100000-0000-4000-8000-000000000001','ef200000-0000-4000-8000-000000000002','DPS','[CONTOH] Profile Admin',true,now());
insert into public.user_role_assignments(profile_id,branch_code,role_code,grant_reason) values('ef100000-0000-4000-8000-000000000001','DPS','super_admin','[CONTOH] Rollback profile test');
select pg_temp.set_session_actor('ef100000-0000-4000-8000-000000000001',true);
set local role authenticated;
select public.provision_bulk_user('DPS','{"employee_id":"ef200000-0000-4000-8000-000000000001","full_name":"Wrong typed name","email":"staff.profile.qa@example.invalid","npp":"99381","is_active":false}',array['tester']);
select pg_temp.check_true((select employee_id='ef200000-0000-4000-8000-000000000001' and is_active from public.profiles where id='ef100000-0000-4000-8000-000000000002'));
select pg_temp.set_session_actor('ef100000-0000-4000-8000-000000000002',true);
select pg_temp.set_session_claims('{"aal":"aal1"}',true);
select pg_temp.check_true(public.initial_password_change_required());
select pg_temp.check_true(not private.actor_enabled());
select pg_temp.check_true(not private.branch_access('DPS'));
do $$begin begin delete from private.bulk_initial_passwords where profile_id=auth.uid();raise exception 'Expected private marker denial';exception when insufficient_privilege then null;end;end $$;
do $$begin begin perform public.provision_bulk_user('DPS','{}',array['super_admin']);raise exception 'Expected bulk RBAC denial';exception when insufficient_privilege then null;end;end $$;
reset role;
update auth.users set encrypted_password='[CONTOH] Auth-managed password change simulation' where id='ef100000-0000-4000-8000-000000000002';
set local role authenticated;
select pg_temp.check_true(not public.initial_password_change_required());
select pg_temp.check_true(private.actor_enabled());
select pg_temp.check_true(private.branch_access('DPS'));
select pg_temp.set_session_actor('ef100000-0000-4000-8000-000000000001',true);
select pg_temp.check_true(private.has_role('DPS',array['super_admin']));
do $$begin begin perform public.provision_bulk_user('DPS','{"employee_id":"ef200000-0000-4000-8000-000000000001","full_name":"Wrong","email":"staff.profile.qa@example.invalid","npp":"99381","is_active":false}',array['tester']);raise exception 'Expected duplicate rejection';exception when check_violation then null;end;end $$;
reset role;
select pass('Password-only bulk creates profile and roles atomically; initial password change, RBAC and duplicate protections retained');
select * from finish();rollback;
