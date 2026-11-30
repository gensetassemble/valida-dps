-- Private HRGA attributes are separate from the broadly readable directory.
create table public.employee_demographic_profiles (
 id uuid primary key default gen_random_uuid(), employee_id uuid not null unique,
 branch_code text not null, gender text check(gender in ('M','F')),
 updated_at timestamptz not null default now(), updated_by uuid references auth.users(id),
 foreign key(employee_id,branch_code) references public.employee_directory(id,branch_code)
);
create table public.employee_work_placements (
 id uuid primary key default gen_random_uuid(), employee_id uuid not null, branch_code text not null,
 placement_key text not null, kind text not null check(kind in ('project','labour')),
 provider text, project_name text, contract_number text, rab_number text, spk_number text, ppbj text,
 position text, organization_unit text, notes text, start_date date, end_date date,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid references auth.users(id),
 foreign key(employee_id,branch_code) references public.employee_directory(id,branch_code),
 unique(employee_id,placement_key), check(start_date is null or end_date is null or end_date>=start_date),
 check(length(coalesce(provider,''))<=250 and length(coalesce(project_name,''))<=250 and length(coalesce(contract_number,''))<=250
 and length(coalesce(rab_number,''))<=250 and length(coalesce(spk_number,''))<=250 and length(coalesce(ppbj,''))<=250
 and length(coalesce(position,''))<=250 and length(coalesce(organization_unit,''))<=250 and length(coalesce(notes,''))<=2000)
);
create index on public.employee_work_placements(branch_code,employee_id);
create table public.employee_demographic_history (
 id uuid primary key default gen_random_uuid(), branch_code text not null,
 employee_id uuid not null, record_id uuid not null, record_type text not null,
 before_values jsonb, after_values jsonb not null, created_at timestamptz not null default now(), actor_id uuid not null references auth.users(id),
 foreign key(employee_id,branch_code) references public.employee_directory(id,branch_code)
);
create index on public.employee_demographic_history(branch_code,employee_id,created_at desc);
create table public.employee_demographic_runs (
 id uuid primary key default gen_random_uuid(), branch_code text not null references public.branches(code),
 source_name text not null check(length(source_name) between 1 and 180), source_hash text not null check(source_hash ~ '^[a-f0-9]{64}$'),
 result jsonb not null, created_at timestamptz not null default now(), created_by uuid not null default auth.uid() references auth.users(id)
);
do $$ declare t text; begin
 foreach t in array array['employee_demographic_profiles','employee_work_placements','employee_demographic_history','employee_demographic_runs'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from public,anon,authenticated',t);
  execute format('grant select on public.%I to authenticated',t);
  execute format('create policy hrga_read on public.%I for select to authenticated using (private.has_role(branch_code,array[''hrga'',''super_admin'']))',t);
 end loop;
 foreach t in array array['employee_demographic_profiles','employee_work_placements'] loop
  execute format('grant insert,update on public.%I to authenticated',t);
  execute format('create policy hrga_insert on public.%I for insert to authenticated with check (private.has_role(branch_code,array[''hrga'',''super_admin'']) and updated_by=auth.uid())',t);
  execute format('create policy hrga_update on public.%I for update to authenticated using (private.has_role(branch_code,array[''hrga'',''super_admin''])) with check (private.has_role(branch_code,array[''hrga'',''super_admin'']) and updated_by=auth.uid())',t);
 end loop;
end $$;
grant insert on public.employee_demographic_runs to authenticated;
create policy hrga_insert on public.employee_demographic_runs for insert to authenticated with check(private.has_role(branch_code,array['hrga','super_admin']) and created_by=auth.uid());

create function private.demographic_history() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not private.has_role(new.branch_code,array['hrga','super_admin']) then raise exception 'Akses demografi ditolak.' using errcode='42501'; end if;
 if tg_op='UPDATE' and (new.employee_id<>old.employee_id or new.branch_code<>old.branch_code or new.id<>old.id) then raise exception 'Identitas penempatan tidak dapat dipindahkan.'; end if;
 insert into public.employee_demographic_history(branch_code,employee_id,record_id,record_type,before_values,after_values,actor_id)
 values(new.branch_code,new.employee_id,new.id,tg_table_name,case when tg_op='UPDATE' then to_jsonb(old) end,to_jsonb(new),auth.uid());
 return new;
end $$;
revoke all on function private.demographic_history() from public,anon,authenticated;
create trigger record_demographic_history after insert or update on public.employee_demographic_profiles for each row execute function private.demographic_history();
create trigger record_demographic_history after insert or update on public.employee_work_placements for each row execute function private.demographic_history();
create trigger audit_demographic_run after insert on public.employee_demographic_runs for each row execute function private.audit_business_record();

create function private.sync_employee_demographics(b text,items jsonb,expected text default null) returns jsonb
language plpgsql security invoker set search_path='' set statement_timeout='45s' set lock_timeout='5s' as $$
declare
 item jsonb; entry jsonb; e public.employee_directory; dp public.employee_demographic_profiles; wp public.employee_work_placements;
 namekey text; npptext text; matches integer; snapshot jsonb:='[]'; resultrows jsonb:='[]'; changes jsonb; target jsonb; oldbusiness jsonb; newbusiness jsonb;
 oldplacements jsonb; k text; pkey text; finger text; newperson boolean; changed boolean; added integer:=0; updated integer:=0; pa integer:=0; pu integer:=0;
begin
 if auth.uid() is null or not private.has_role(b,array['hrga','super_admin']) then raise exception 'Impor demografi hanya untuk HRGA dan Super Admin cabang ini.' using errcode='42501'; end if;
 if jsonb_typeof(items) is distinct from 'array' or jsonb_array_length(items) not between 1 and 500 or octet_length(items::text)>2000000 then raise exception 'Isi 1–500 pegawai per file.';end if;
 -- Also serialize against ordinary directory writes, including inserts without NPP.
 lock table public.employee_directory in share row exclusive mode;
 perform pg_advisory_xact_lock(hashtextextended('employee-demographics:'||b,0));
 for item in select value from jsonb_array_elements(items) loop
  if jsonb_typeof(item)<>'object' or length(trim(coalesce(item->>'full_name',''))) not between 2 and 160
   or coalesce(item->>'employment_category','') not in ('PT','PTT_REGULAR','PTT_PROJECT','LS')
   or jsonb_typeof(item->'placements') is distinct from 'array' or jsonb_array_length(item->'placements')>30
   or (select count(*) from jsonb_object_keys(item) f where f not in ('full_name','npp','employment_category','position','organization_unit','gender','placements','source'))>0
   or exists(select 1 from jsonb_each(item) f where f.key<>'placements' and jsonb_typeof(f.value) not in ('string','null'))
   then raise exception 'Format pegawai tidak valid.';end if;
  foreach k in array array['npp','position','organization_unit','source'] loop
   if length(coalesce(item->>k,''))>250 then raise exception 'Isian pegawai terlalu panjang.';end if;
  end loop;
  if item->>'gender' is not null and item->>'gender' not in ('M','F') then raise exception 'Jenis kelamin tidak dikenali.';end if;
  e:=null;dp:=null;namekey:=lower(regexp_replace(trim(item->>'full_name'),'\s+',' ','g'));npptext:=nullif(trim(item->>'npp'),'');
  if npptext is not null then select * into e from public.employee_directory where branch_code=b and npp=npptext and merged_into_employee_id is null for update;end if;
  if e.id is not null and lower(regexp_replace(trim(e.full_name),'\s+',' ','g'))<>namekey then raise exception '%: nama dan NPP tidak cocok.',item->>'source';end if;
  if e.id is null then
   select count(*) into matches from public.employee_directory where branch_code=b and merged_into_employee_id is null and lower(regexp_replace(trim(full_name),'\s+',' ','g'))=namekey;
   if matches>1 then raise exception '%: nama cocok dengan beberapa pegawai. Lengkapi NPP yang tepat.',item->>'source';end if;
   if matches=1 then select * into e from public.employee_directory where branch_code=b and merged_into_employee_id is null and lower(regexp_replace(trim(full_name),'\s+',' ','g'))=namekey for update;end if;
  end if;
  if e.id is not null and e.archived_at is not null then raise exception '%: pegawai berada di arsip. Periksa identitas atau pulihkan melalui direktori.',item->>'source';end if;
  if e.npp is not null and npptext is not null and e.npp<>npptext then raise exception '%: NPP berbeda dari direktori.',item->>'source';end if;
  if e.id is not null then
   select * into dp from public.employee_demographic_profiles where employee_id=e.id and branch_code=b for update;
   perform 1 from public.employee_work_placements where employee_id=e.id and branch_code=b for update;
  end if;
  select coalesce(jsonb_agg(to_jsonb(p) order by p.id),'[]') into oldplacements from public.employee_work_placements p where p.employee_id=e.id and p.branch_code=b;
  snapshot:=snapshot||jsonb_build_array(jsonb_build_object('employee',to_jsonb(e),'profile',to_jsonb(dp),'placements',oldplacements));
  newperson:=e.id is null;changed:=false;changes:='[]';
  oldbusiness:=case when newperson then '{}' else jsonb_build_object('full_name',e.full_name,'npp',e.npp,'employment_category',e.employment_category,'position',e.position,'organization_unit',e.organization_unit) end;
  target:=oldbusiness||(item-'gender'-'source'-'placements');
  for k in select jsonb_object_keys(target) loop
   if target->k is distinct from oldbusiness->k then changes:=changes||jsonb_build_array(jsonb_build_object('field',k,'before',oldbusiness->k,'after',target->k));changed:=true;end if;
  end loop;
  if newperson then
   insert into public.employee_directory(branch_code,full_name,npp,employment_category,position,organization_unit,employment_status,verification_status,is_active)
   values(b,trim(target->>'full_name'),nullif(target->>'npp',''),target->>'employment_category',target->>'position',target->>'organization_unit','unknown','pending',true) returning * into e;
   added:=added+1;
  elsif changed then
   update public.employee_directory set full_name=trim(target->>'full_name'),npp=nullif(target->>'npp',''),employment_category=target->>'employment_category',position=target->>'position',organization_unit=target->>'organization_unit' where id=e.id and branch_code=b;
  end if;
  if item ? 'gender' and (dp.id is null or dp.gender is distinct from item->>'gender') then
   insert into public.employee_demographic_profiles(employee_id,branch_code,gender,updated_by) values(e.id,b,item->>'gender',auth.uid())
   on conflict(employee_id) do update set gender=excluded.gender,updated_at=now(),updated_by=auth.uid();
   changes:=changes||jsonb_build_array(jsonb_build_object('field','gender','before',dp.gender,'after',item->>'gender'));changed:=true;
  end if;
  for entry in select value from jsonb_array_elements(item->'placements') loop
   if jsonb_typeof(entry)<>'object' or coalesce(entry->>'kind','') not in ('project','labour')
    or (select count(*) from jsonb_object_keys(entry) f where f not in ('kind','provider','project_name','contract_number','rab_number','spk_number','ppbj','position','organization_unit','notes','start_date','end_date'))>0
    or exists(select 1 from jsonb_each(entry) f where jsonb_typeof(f.value) not in ('string','null'))
    or (entry->>'kind'='project' and item->>'employment_category'<>'PTT_PROJECT') or (entry->>'kind'='labour' and item->>'employment_category'<>'LS') then raise exception 'Data penempatan tidak valid.';end if;
   for k in select jsonb_object_keys(entry) loop
    if length(coalesce(entry->>k,''))>(case when k='notes' then 2000 else 250 end) then raise exception 'Isian penempatan terlalu panjang.';end if;
   end loop;
   foreach k in array array['start_date','end_date'] loop
    if entry->>k is not null and ((entry->>k)!~'^[0-9]{4}-[0-9]{2}-[0-9]{2}$' or to_char((entry->>k)::date,'YYYY-MM-DD')<>entry->>k) then raise exception 'Tanggal kontrak tidak valid.';end if;
   end loop;
   if entry->>'kind'='project' and coalesce(nullif(entry->>'project_name',''),nullif(entry->>'contract_number','')) is null then raise exception '%: lengkapi nama proyek atau nomor kontrak.',item->>'source';end if;
   if entry->>'kind'='labour' and nullif(trim(entry->>'provider'),'') is null then raise exception '%: penyedia LS wajib diisi.',item->>'source';end if;
   pkey:=md5(jsonb_build_array(entry->>'kind',lower(trim(coalesce(entry->>'provider',''))),
    case when nullif(entry->>'contract_number','') is not null then lower(trim(entry->>'contract_number'))
    else lower(trim(coalesce(entry->>'project_name','')))||'|'||lower(trim(coalesce(entry->>'spk_number','')))||'|'||coalesce(entry->>'start_date','') end)::text);
   wp:=null;select * into wp from public.employee_work_placements where employee_id=e.id and placement_key=pkey and branch_code=b for update;
   oldbusiness:=case when wp.id is null then '{}' else to_jsonb(wp)-'id'-'employee_id'-'branch_code'-'placement_key'-'created_at'-'updated_at'-'updated_by' end;
   newbusiness:=oldbusiness||entry;
   if wp.id is null then
    insert into public.employee_work_placements(employee_id,branch_code,placement_key,kind,provider,project_name,contract_number,rab_number,spk_number,ppbj,position,organization_unit,notes,start_date,end_date,updated_by)
    values(e.id,b,pkey,newbusiness->>'kind',newbusiness->>'provider',newbusiness->>'project_name',newbusiness->>'contract_number',newbusiness->>'rab_number',newbusiness->>'spk_number',newbusiness->>'ppbj',newbusiness->>'position',newbusiness->>'organization_unit',newbusiness->>'notes',nullif(newbusiness->>'start_date','')::date,nullif(newbusiness->>'end_date','')::date,auth.uid());
    pa:=pa+1;changed:=true;changes:=changes||jsonb_build_array(jsonb_build_object('field','placement','before',null,'after',entry));
   elsif newbusiness<>oldbusiness then
    update public.employee_work_placements set provider=newbusiness->>'provider',project_name=newbusiness->>'project_name',contract_number=newbusiness->>'contract_number',rab_number=newbusiness->>'rab_number',spk_number=newbusiness->>'spk_number',ppbj=newbusiness->>'ppbj',position=newbusiness->>'position',organization_unit=newbusiness->>'organization_unit',notes=newbusiness->>'notes',start_date=nullif(newbusiness->>'start_date','')::date,end_date=nullif(newbusiness->>'end_date','')::date,updated_at=now(),updated_by=auth.uid() where id=wp.id and branch_code=b;
    pu:=pu+1;changed:=true;
    for k in select jsonb_object_keys(newbusiness) loop
     if newbusiness->k is distinct from oldbusiness->k then changes:=changes||jsonb_build_array(jsonb_build_object('field',k,'before',oldbusiness->k,'after',newbusiness->k));end if;
    end loop;
   end if;
  end loop;
  if not newperson and changed then updated:=updated+1;end if;
  resultrows:=resultrows||jsonb_build_array(jsonb_build_object('name',item->>'full_name','source',item->>'source','action',case when newperson then 'added' when changed then 'updated' else 'unchanged' end,'changes',changes));
 end loop;
 finger:=md5(jsonb_build_object('items',items,'snapshot',snapshot)::text);
 if expected is not null and expected<>finger then raise exception 'Data berubah sejak pemeriksaan. Periksa ulang file sebelum menerapkan.' using errcode='40001';end if;
 return jsonb_build_object('fingerprint',finger,'rows',resultrows,'employees_added',added,'employees_updated',updated,'placements_added',pa,'placements_updated',pu);
end $$;
revoke all on function private.sync_employee_demographics(text,jsonb,text) from public,anon;
grant execute on function private.sync_employee_demographics(text,jsonb,text) to authenticated;

create function public.preview_employee_demographics(b text,items jsonb) returns jsonb
language plpgsql security invoker set search_path='' set statement_timeout='45s' as $$
declare result jsonb;
begin
 begin
  result:=private.sync_employee_demographics(b,items,null);
  raise exception using errcode='PDM01',message='ROLLBACK_DEMOGRAPHIC_PREVIEW';
 exception when sqlstate 'PDM01' then return result;end;
end $$;
create function public.apply_employee_demographics(b text,items jsonb,expected text,filename text,filehash text) returns jsonb
language plpgsql security invoker set search_path='' set statement_timeout='45s' as $$
declare result jsonb;
begin
 if expected is null or expected !~ '^[a-f0-9]{32}$' then raise exception 'Periksa file terlebih dahulu.';end if;
 result:=private.sync_employee_demographics(b,items,expected);
 insert into public.employee_demographic_runs(branch_code,source_name,source_hash,result)
 values(b,filename,filehash,result-'rows'-'fingerprint');
 return result;
end $$;
revoke all on function public.preview_employee_demographics(text,jsonb) from public,anon;
revoke all on function public.apply_employee_demographics(text,jsonb,text,text,text) from public,anon;
grant execute on function public.preview_employee_demographics(text,jsonb) to authenticated;
grant execute on function public.apply_employee_demographics(text,jsonb,text,text,text) to authenticated;
