create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null,
  role text not null default 'editor' check (role in ('super_admin', 'editor')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.company_profile (
  id int primary key default 1 check (id = 1),
  name text,
  tagline text,
  about text,
  vision text,
  mission text,
  history text,
  logo_url text,
  address text,
  email text,
  phone text,
  whatsapp text,
  social_links jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

insert into public.company_profile (id)
values (1)
on conflict (id) do nothing;

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  position text,
  photo_url text,
  sort_order int not null default 0
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique
);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  content jsonb not null,
  cover_url text,
  category_id uuid references public.categories on delete set null,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  meta_title text,
  meta_description text,
  author_id uuid references public.profiles on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.article_tags (
  article_id uuid not null references public.articles on delete cascade,
  tag_id uuid not null references public.tags on delete cascade,
  primary key (article_id, tag_id)
);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  event_date date not null,
  location text,
  description text,
  cover_url text,
  video_url text,
  status text not null default 'draft'
    check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.activity_photos (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.activities on delete cascade,
  photo_path text not null,
  caption text,
  sort_order int not null default 0
);

create index articles_status_published_at_idx
  on public.articles (status, published_at desc)
  where deleted_at is null;
create index activities_event_date_idx
  on public.activities (event_date desc);
create index activity_photos_activity_sort_idx
  on public.activity_photos (activity_id, sort_order);

create function public.is_staff()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and is_active
  );
$$;

create function public.is_super_admin()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and is_active
      and role = 'super_admin'
  );
$$;

revoke all on function public.is_staff() from public;
revoke all on function public.is_super_admin() from public;
grant execute on function public.is_staff() to anon, authenticated;
grant execute on function public.is_super_admin() to anon, authenticated;

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public;

create trigger company_profile_set_updated_at
  before update on public.company_profile
  for each row execute function public.set_updated_at();
create trigger articles_set_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();
create trigger activities_set_updated_at
  before update on public.activities
  for each row execute function public.set_updated_at();

create function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Admin'
    )
  );
  return new;
end;
$$;

revoke all on function public.handle_new_auth_user() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

alter table public.profiles enable row level security;
alter table public.company_profile enable row level security;
alter table public.team_members enable row level security;
alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.articles enable row level security;
alter table public.article_tags enable row level security;
alter table public.activities enable row level security;
alter table public.activity_photos enable row level security;

grant select on
  public.company_profile,
  public.team_members,
  public.categories,
  public.tags,
  public.articles,
  public.article_tags,
  public.activities,
  public.activity_photos
to anon, authenticated;
grant select, insert, update, delete on
  public.profiles,
  public.company_profile,
  public.team_members,
  public.categories,
  public.tags,
  public.articles,
  public.article_tags,
  public.activities,
  public.activity_photos
to authenticated;

create policy "Profiles are readable by their owner or super admin"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_super_admin()));
create policy "Super admins manage profiles"
  on public.profiles for all to authenticated
  using ((select public.is_super_admin()))
  with check ((select public.is_super_admin()));

create policy "Company profile is public"
  on public.company_profile for select to anon, authenticated
  using (true);
create policy "Super admins manage company profile"
  on public.company_profile for all to authenticated
  using ((select public.is_super_admin()))
  with check ((select public.is_super_admin()));

create policy "Team members are public"
  on public.team_members for select to anon, authenticated
  using (true);
create policy "Super admins manage team members"
  on public.team_members for all to authenticated
  using ((select public.is_super_admin()))
  with check ((select public.is_super_admin()));

create policy "Categories are readable"
  on public.categories for select to anon, authenticated
  using (true);
create policy "Staff manage categories"
  on public.categories for all to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create policy "Tags are readable"
  on public.tags for select to anon, authenticated
  using (true);
create policy "Staff manage tags"
  on public.tags for all to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create policy "Published articles are public"
  on public.articles for select to anon, authenticated
  using (status = 'published' and deleted_at is null);
create policy "Staff read active articles and super admins read deleted articles"
  on public.articles for select to authenticated
  using (
    (select public.is_staff())
    and (deleted_at is null or (select public.is_super_admin()))
  );
create policy "Staff create articles"
  on public.articles for insert to authenticated
  with check ((select public.is_staff()) and deleted_at is null);
create policy "Staff update articles"
  on public.articles for update to authenticated
  using (
    (select public.is_staff())
    and (deleted_at is null or (select public.is_super_admin()))
  )
  with check ((select public.is_staff()));
create policy "Super admins permanently delete articles"
  on public.articles for delete to authenticated
  using ((select public.is_super_admin()));

create policy "Published article tags are public"
  on public.article_tags for select to anon, authenticated
  using (
    exists (
      select 1
      from public.articles
      where articles.id = article_tags.article_id
        and articles.status = 'published'
        and articles.deleted_at is null
    )
  );
create policy "Staff manage article tags"
  on public.article_tags for all to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create policy "Published activities are public"
  on public.activities for select to anon, authenticated
  using (status = 'published');
create policy "Staff manage activities"
  on public.activities for all to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create policy "Photos of published activities are public"
  on public.activity_photos for select to anon, authenticated
  using (
    exists (
      select 1
      from public.activities
      where activities.id = activity_photos.activity_id
        and activities.status = 'published'
    )
  );
create policy "Staff manage activity photos"
  on public.activity_photos for all to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'media',
  'media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Media objects are publicly readable"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'media');

create policy "Staff upload media outside company folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'media'
    and (select public.is_staff())
    and coalesce((storage.foldername(name))[1], '') in ('articles', 'activities')
  );

create policy "Super admins upload company media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'media'
    and (select public.is_super_admin())
    and (storage.foldername(name))[1] = 'company'
  );

create policy "Staff update media outside company folder"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'media'
    and (select public.is_staff())
    and coalesce((storage.foldername(name))[1], '') in ('articles', 'activities')
  )
  with check (
    bucket_id = 'media'
    and (select public.is_staff())
    and coalesce((storage.foldername(name))[1], '') in ('articles', 'activities')
  );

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

create policy "Staff delete media outside company folder"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'media'
    and (select public.is_staff())
    and coalesce((storage.foldername(name))[1], '') in ('articles', 'activities')
  );

create policy "Super admins delete company media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'media'
    and (select public.is_super_admin())
    and (storage.foldername(name))[1] = 'company'
  );
