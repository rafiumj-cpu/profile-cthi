alter table public.company_profile
  add column if not exists founder_whatsapp text;

notify pgrst, 'reload schema';
