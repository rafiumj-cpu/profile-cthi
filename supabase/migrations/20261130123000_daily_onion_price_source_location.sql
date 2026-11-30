alter table public.daily_onion_prices
  add column if not exists source_location text;

alter table public.daily_onion_prices
  drop constraint if exists daily_onion_prices_source_location_length;

alter table public.daily_onion_prices
  add constraint daily_onion_prices_source_location_length
  check (
    source_location is null
    or char_length(source_location) <= 200
  );

notify pgrst, 'reload schema';
