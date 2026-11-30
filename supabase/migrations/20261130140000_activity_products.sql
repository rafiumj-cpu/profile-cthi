create table public.activity_products (
  activity_id uuid not null references public.activities on delete cascade,
  product_id uuid not null references public.products on delete cascade,
  primary key (activity_id, product_id)
);

create index activity_products_product_id_idx
  on public.activity_products (product_id, activity_id);

alter table public.activity_products enable row level security;

grant select on public.activity_products to anon, authenticated;
grant insert, update, delete on public.activity_products to authenticated;

create policy "Published activity product links are public"
  on public.activity_products for select to anon, authenticated
  using (
    exists (
      select 1
      from public.activities
      join public.products on products.id = activity_products.product_id
      where activities.id = activity_products.activity_id
        and activities.status = 'published'
        and products.status = 'published'
        and products.deleted_at is null
    )
  );

create policy "Staff manage activity product links"
  on public.activity_products for all to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create function public.replace_activity_products(
  p_activity_id uuid,
  p_product_ids uuid[]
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

  delete from public.activity_products
  where activity_id = p_activity_id;

  insert into public.activity_products (activity_id, product_id)
  select p_activity_id, product_id
  from pg_catalog.unnest(coalesce(p_product_ids, array[]::uuid[])) as selected(product_id);
end;
$$;

revoke all on function public.replace_activity_products(uuid, uuid[]) from public;
grant execute on function public.replace_activity_products(uuid, uuid[]) to authenticated;

notify pgrst, 'reload schema';
