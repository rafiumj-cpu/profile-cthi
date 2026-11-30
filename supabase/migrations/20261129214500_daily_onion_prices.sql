create table public.daily_onion_prices (
  id int primary key default 1 check (id = 1),
  published_date date,
  items jsonb not null default '[]'::jsonb
    check (jsonb_typeof(items) = 'array'),
  updated_at timestamptz not null default now()
);

insert into public.daily_onion_prices (id)
values (1)
on conflict (id) do nothing;

create trigger daily_onion_prices_set_updated_at
  before update on public.daily_onion_prices
  for each row execute function public.set_updated_at();

alter table public.daily_onion_prices enable row level security;

grant select on public.daily_onion_prices to anon, authenticated;
grant insert, update on public.daily_onion_prices to authenticated;

create policy "Daily onion prices are public"
  on public.daily_onion_prices for select to anon, authenticated
  using (true);

create policy "Staff manage daily onion prices"
  on public.daily_onion_prices for all to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

notify pgrst, 'reload schema';
