-- Restrict company_profile, team_members, and company media storage writes to super_admin only

drop policy if exists "Staff manage company profile"
  on public.company_profile;
drop policy if exists "Super admins manage company profile"
  on public.company_profile;
create policy "Super admins manage company profile"
  on public.company_profile for all to authenticated
  using ((select public.is_super_admin()))
  with check ((select public.is_super_admin()));

drop policy if exists "Staff manage team members"
  on public.team_members;
drop policy if exists "Super admins manage team members"
  on public.team_members;
create policy "Super admins manage team members"
  on public.team_members for all to authenticated
  using ((select public.is_super_admin()))
  with check ((select public.is_super_admin()));

drop policy if exists "Staff upload company media"
  on storage.objects;
drop policy if exists "Super admins upload company media"
  on storage.objects;
create policy "Super admins upload company media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'media'
    and (select public.is_super_admin())
    and (storage.foldername(name))[1] = 'company'
  );

drop policy if exists "Staff update company media"
  on storage.objects;
drop policy if exists "Super admins update company media"
  on storage.objects;
create policy "Super admins update company media"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'media'
    and (select public.is_super_admin())
    and (storage.foldername(name))[1] = 'company'
  )
  with check (
    bucket_id = 'media'
    and (select public.is_super_admin())
    and (storage.foldername(name))[1] = 'company'
  );

drop policy if exists "Staff delete company media"
  on storage.objects;
drop policy if exists "Super admins delete company media"
  on storage.objects;
create policy "Super admins delete company media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'media'
    and (select public.is_super_admin())
    and (storage.foldername(name))[1] = 'company'
  );

notify pgrst, 'reload schema';
