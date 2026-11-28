alter table public.company_profile
  add column founder_name text,
  add column founder_position text,
  add column founder_bio text,
  add column founder_photo_url text;

alter table public.team_members
  add column bio text;

notify pgrst, 'reload schema';
