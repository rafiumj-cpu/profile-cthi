create function public.replace_article_tags(
  p_article_id uuid,
  p_tag_ids uuid[]
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  delete from public.article_tags
  where article_id = p_article_id;

  insert into public.article_tags (article_id, tag_id)
  select p_article_id, distinct_tag_id
  from (
    select distinct unnest(coalesce(p_tag_ids, '{}'::uuid[])) as distinct_tag_id
  ) as unique_tags;
end;
$$;

revoke all on function public.replace_article_tags(uuid, uuid[]) from public;
grant execute on function public.replace_article_tags(uuid, uuid[]) to authenticated;
