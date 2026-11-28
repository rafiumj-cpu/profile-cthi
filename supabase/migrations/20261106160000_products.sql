create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  slug text not null unique,
  summary text check (summary is null or char_length(summary) <= 500),
  description text,
  image_url text,
  price numeric(14, 0) not null check (price >= 0),
  order_url text check (order_url is null or order_url ~ '^https?://'),
  status text not null default 'draft'
    check (status in ('draft', 'published')),
  author_id uuid references public.profiles on delete set null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.article_products (
  article_id uuid not null references public.articles on delete cascade,
  product_id uuid not null references public.products on delete cascade,
  primary key (article_id, product_id)
);

create index products_status_created_at_idx
  on public.products (status, created_at desc)
  where deleted_at is null;
create index article_products_product_id_idx
  on public.article_products (product_id, article_id);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

alter table public.products enable row level security;
alter table public.article_products enable row level security;

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.article_products to anon, authenticated;
grant insert, update, delete on public.article_products to authenticated;

create policy "Published products are public"
  on public.products for select to anon, authenticated
  using (status = 'published' and deleted_at is null);
create policy "Staff read active products"
  on public.products for select to authenticated
  using ((select public.is_staff()) and deleted_at is null);
create policy "Staff create products"
  on public.products for insert to authenticated
  with check ((select public.is_staff()) and deleted_at is null);
create policy "Staff update products"
  on public.products for update to authenticated
  using ((select public.is_staff()) and deleted_at is null)
  with check ((select public.is_staff()));
create policy "Staff delete products"
  on public.products for delete to authenticated
  using ((select public.is_staff()));

create policy "Published product article links are public"
  on public.article_products for select to anon, authenticated
  using (
    exists (
      select 1
      from public.articles
      join public.products on products.id = article_products.product_id
      where articles.id = article_products.article_id
        and articles.status = 'published'
        and articles.deleted_at is null
        and products.status = 'published'
        and products.deleted_at is null
    )
  );
create policy "Staff manage product article links"
  on public.article_products for all to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create function public.replace_product_articles(
  p_product_id uuid,
  p_article_ids uuid[]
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

  delete from public.article_products
  where product_id = p_product_id;

  insert into public.article_products (article_id, product_id)
  select distinct article_id, p_product_id
  from pg_catalog.unnest(coalesce(p_article_ids, array[]::uuid[])) as selected(article_id);
end;
$$;

create function public.replace_article_products(
  p_article_id uuid,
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

  delete from public.article_products
  where article_id = p_article_id;

  insert into public.article_products (article_id, product_id)
  select p_article_id, product_id
  from pg_catalog.unnest(coalesce(p_product_ids, array[]::uuid[])) as selected(product_id);
end;
$$;

revoke all on function public.replace_product_articles(uuid, uuid[]) from public;
revoke all on function public.replace_article_products(uuid, uuid[]) from public;
grant execute on function public.replace_product_articles(uuid, uuid[]) to authenticated;
grant execute on function public.replace_article_products(uuid, uuid[]) to authenticated;

create policy "Staff upload product media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'media'
    and (select public.is_staff())
    and (storage.foldername(name))[1] = 'products'
  );
create policy "Staff update product media"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'media'
    and (select public.is_staff())
    and (storage.foldername(name))[1] = 'products'
  )
  with check (
    bucket_id = 'media'
    and (select public.is_staff())
    and (storage.foldername(name))[1] = 'products'
  );
create policy "Staff delete product media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'media'
    and (select public.is_staff())
    and (storage.foldername(name))[1] = 'products'
  );

notify pgrst, 'reload schema';
