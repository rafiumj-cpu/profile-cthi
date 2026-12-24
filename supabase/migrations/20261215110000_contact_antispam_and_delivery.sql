alter table public.contact_messages
  add column if not exists sender_ip_hash text,
  add column if not exists content_hash text,
  add column if not exists email_notification_status text not null default 'skipped'
    check (email_notification_status in ('sent', 'failed', 'skipped', 'not_configured')),
  add column if not exists whatsapp_notification_status text not null default 'skipped'
    check (whatsapp_notification_status in ('sent', 'failed', 'skipped', 'not_configured')),
  add column if not exists notification_error text,
  add column if not exists notified_at timestamptz;

create index if not exists contact_messages_ip_created_idx
  on public.contact_messages (sender_ip_hash, created_at desc)
  where sender_ip_hash is not null;

create index if not exists contact_messages_content_hash_idx
  on public.contact_messages (content_hash, created_at desc)
  where content_hash is not null;

grant select, insert, update, delete on public.contact_messages to service_role;

create table if not exists public.contact_submission_attempts (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  email_hash text,
  token_nonce text,
  outcome text not null
    check (outcome in ('accepted', 'rate_limited', 'spam_blocked', 'validation_failed')),
  created_at timestamptz not null default now()
);

create index if not exists contact_submission_attempts_ip_created_idx
  on public.contact_submission_attempts (ip_hash, created_at desc);

create index if not exists contact_submission_attempts_email_created_idx
  on public.contact_submission_attempts (email_hash, created_at desc)
  where email_hash is not null;

create unique index if not exists contact_submission_attempts_token_nonce_idx
  on public.contact_submission_attempts (token_nonce)
  where token_nonce is not null and outcome = 'accepted';

alter table public.contact_submission_attempts enable row level security;

revoke all on table public.contact_submission_attempts from public, anon, authenticated;
grant select, insert, delete on table public.contact_submission_attempts to service_role;
