alter table public.company_profile
  add column if not exists about_gallery jsonb not null default '[]'::jsonb;

alter table public.company_profile
  drop constraint if exists company_profile_about_gallery_limit;

alter table public.company_profile
  add constraint company_profile_about_gallery_limit
  check (case
    when jsonb_typeof(about_gallery) = 'array'
      then jsonb_array_length(about_gallery) <= 10
    else false
  end
  );
