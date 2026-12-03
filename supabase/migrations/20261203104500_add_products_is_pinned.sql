ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS is_pinned boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS products_pinned_created_idx
  ON public.products (is_pinned DESC, created_at DESC)
  WHERE status = 'published' AND deleted_at IS NULL;
