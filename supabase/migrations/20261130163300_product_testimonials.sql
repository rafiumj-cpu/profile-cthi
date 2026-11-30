create table public.product_testimonials (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products on delete cascade,
  image_url text,
  video_url text,
  sort_order integer not null check (sort_order between 0 and 9),
  created_at timestamptz not null default now(),
  constraint product_testimonials_one_media_type
    check ((image_url is null) <> (video_url is null)),
  constraint product_testimonials_video_url
    check (
      video_url is null
      or (
        char_length(video_url) <= 2048
        and (
          video_url ~* '^https://(www\.|m\.)?youtube\.com/'
          or video_url ~* '^https://youtu\.be/'
        )
      )
    ),
  unique (product_id, sort_order)
);

alter table public.product_testimonials enable row level security;

grant select on public.product_testimonials to anon, authenticated;
grant insert, update, delete on public.product_testimonials to authenticated;

create policy "Published product testimonials are public"
  on public.product_testimonials for select to anon, authenticated
  using (
    exists (
      select 1
      from public.products
      where products.id = product_testimonials.product_id
        and products.status = 'published'
        and products.deleted_at is null
    )
  );

create policy "Staff manage product testimonials"
  on public.product_testimonials for all to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create function public.replace_product_testimonials(
  p_product_id uuid,
  p_testimonials jsonb
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not (select public.is_staff()) then
    raise exception 'Staff access required';
  end if;

  if jsonb_typeof(coalesce(p_testimonials, '[]'::jsonb)) is distinct from 'array' then
    raise exception 'Testimonials must be a JSON array';
  end if;

  if jsonb_array_length(coalesce(p_testimonials, '[]'::jsonb)) > 10 then
    raise exception 'A product can contain at most 10 testimonials';
  end if;

  if exists (
    select 1
    from pg_catalog.jsonb_to_recordset(coalesce(p_testimonials, '[]'::jsonb))
      as testimonial(image_url text, video_url text, sort_order integer)
    where (testimonial.image_url is null) = (testimonial.video_url is null)
      or testimonial.sort_order is null
      or testimonial.sort_order < 0
      or testimonial.sort_order > 9
  ) then
    raise exception 'Invalid product testimonial data';
  end if;

  delete from public.product_testimonials
  where product_id = p_product_id;

  insert into public.product_testimonials (
    product_id,
    image_url,
    video_url,
    sort_order
  )
  select
    p_product_id,
    testimonial.image_url,
    testimonial.video_url,
    testimonial.sort_order
  from pg_catalog.jsonb_to_recordset(coalesce(p_testimonials, '[]'::jsonb))
    as testimonial(image_url text, video_url text, sort_order integer);
end;
$$;

revoke all on function public.replace_product_testimonials(uuid, jsonb) from public;
grant execute on function public.replace_product_testimonials(uuid, jsonb) to authenticated;

notify pgrst, 'reload schema';
