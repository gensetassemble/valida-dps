-- Test-only helpers. Real Auth sessions keep role/RLS tests representative.
-- Loaded inside each test's transaction; never installed by a migration.
create function pg_temp.set_session_actor(actor text, local_setting boolean default true)
returns text language plpgsql security definer set search_path='' as $$
declare sid uuid; claims jsonb;
begin
 perform set_config('request.jwt.claim.sub',actor,local_setting);
 if nullif(actor,'') is not null and exists(select 1 from auth.users where id=actor::uuid) then
  select id into sid from auth.sessions where user_id=actor::uuid order by created_at desc limit 1;
  if sid is null then
   insert into auth.sessions(id,user_id,created_at,updated_at,aal) values(gen_random_uuid(),actor::uuid,now(),now(),'aal1') returning id into sid;
  end if;
 end if;
 perform set_config('test.auth_session_id',coalesce(sid::text,''),local_setting);
 claims:=coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb-'session_id'-'sub';
 perform set_config('request.jwt.claims',(claims||jsonb_build_object('session_id',sid))::text,local_setting);
 return actor;
end $$;
create function pg_temp.set_session_claims(source text, local_setting boolean default true)
returns text language plpgsql security definer set search_path='' as $$
declare claims jsonb:=source::jsonb;
begin
 if not claims ? 'session_id' then claims:=claims||jsonb_build_object('session_id',nullif(current_setting('test.auth_session_id',true),''));end if;
 perform set_config('request.jwt.claims',claims::text,local_setting);
 return source;
end $$;
