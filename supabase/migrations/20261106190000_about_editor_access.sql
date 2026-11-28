drop policy if exists "Super admins manage company profile"
  on public.company_profile;
create policy "Staff manage company profile"
  on public.company_profile for all to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

drop policy if exists "Super admins manage team members"
  on public.team_members;
create policy "Staff manage team members"
  on public.team_members for all to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

drop policy if exists "Super admins upload company media"
  on storage.objects;
create policy "Staff upload company media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'media'
    and (select public.is_staff())
    and (storage.foldername(name))[1] = 'company'
  );

drop policy if exists "Super admins update company media"
  on storage.objects;
create policy "Staff update company media"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'media'
    and (select public.is_staff())
    and (storage.foldername(name))[1] = 'company'
  )
  with check (
    bucket_id = 'media'
    and (select public.is_staff())
    and (storage.foldername(name))[1] = 'company'
  );

drop policy if exists "Super admins delete company media"
  on storage.objects;
create policy "Staff delete company media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'media'
    and (select public.is_staff())
    and (storage.foldername(name))[1] = 'company'
  );

notify pgrst, 'reload schema';
