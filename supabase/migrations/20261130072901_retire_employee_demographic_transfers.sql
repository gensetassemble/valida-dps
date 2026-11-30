-- Retire bulk transfers while retaining employee records, history, and manual CRUD.
revoke execute on function public.preview_employee_demographics(text,jsonb)
  from public, anon, authenticated;
revoke execute on function public.apply_employee_demographics(text,jsonb,text,text,text)
  from public, anon, authenticated;
revoke execute on function private.sync_employee_demographics(text,jsonb,text)
  from public, anon, authenticated;
