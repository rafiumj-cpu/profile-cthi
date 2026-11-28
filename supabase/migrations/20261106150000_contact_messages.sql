create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 3 and 254),
  phone text check (phone is null or char_length(phone) <= 40),
  subject text not null check (char_length(subject) between 3 and 150),
  message text not null check (char_length(message) between 10 and 5000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index contact_messages_created_at_idx
  on public.contact_messages (created_at desc);
create index contact_messages_unread_idx
  on public.contact_messages (created_at desc)
  where read_at is null;

alter table public.contact_messages enable row level security;

grant select on public.contact_messages to authenticated;
grant update (read_at) on public.contact_messages to authenticated;
grant insert on public.contact_messages to service_role;

create policy "Staff read contact messages"
  on public.contact_messages for select to authenticated
  using ((select public.is_staff()));
create policy "Staff update contact message read status"
  on public.contact_messages for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));
