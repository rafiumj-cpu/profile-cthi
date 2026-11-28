create function public.save_activity(
  p_activity_id uuid,
  p_title text,
  p_slug text,
  p_event_date date,
  p_location text,
  p_description text,
  p_cover_url text,
  p_video_url text,
  p_status text,
  p_photos jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_activity_id uuid;
begin
  if jsonb_typeof(coalesce(p_photos, '[]'::jsonb)) <> 'array'
    or jsonb_array_length(coalesce(p_photos, '[]'::jsonb)) > 30 then
    raise exception 'An activity can contain at most 30 photos';
  end if;

  if p_status = 'published' and (
    p_cover_url is null
    or not exists (
      select 1
      from pg_catalog.jsonb_to_recordset(coalesce(p_photos, '[]'::jsonb))
        as photo(photo_path text)
      where right(p_cover_url, length(photo.photo_path)) = photo.photo_path
    )
  ) then
    raise exception 'A published activity must have a cover photo in its gallery';
  end if;

  if p_activity_id is null then
    insert into public.activities (
      title,
      slug,
      event_date,
      location,
      description,
      cover_url,
      video_url,
      status
    )
    values (
      p_title,
      p_slug,
      p_event_date,
      p_location,
      p_description,
      p_cover_url,
      p_video_url,
      p_status
    )
    returning id into v_activity_id;
  else
    update public.activities
    set title = p_title,
        slug = p_slug,
        event_date = p_event_date,
        location = p_location,
        description = p_description,
        cover_url = p_cover_url,
        video_url = p_video_url,
        status = p_status
    where id = p_activity_id
    returning id into v_activity_id;

    if v_activity_id is null then
      raise exception 'Activity not found';
    end if;
  end if;

  delete from public.activity_photos
  where activity_id = v_activity_id;

  insert into public.activity_photos (
    activity_id,
    photo_path,
    caption,
    sort_order
  )
  select
    v_activity_id,
    photo.photo_path,
    photo.caption,
    photo.sort_order
  from pg_catalog.jsonb_to_recordset(coalesce(p_photos, '[]'::jsonb))
    as photo(photo_path text, caption text, sort_order integer);

  return v_activity_id;
end;
$$;

revoke all on function public.save_activity(
  uuid, text, text, date, text, text, text, text, text, jsonb
) from public;
grant execute on function public.save_activity(
  uuid, text, text, date, text, text, text, text, text, jsonb
) to authenticated;
