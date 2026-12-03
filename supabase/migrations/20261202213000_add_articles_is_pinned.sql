ALTER TABLE public.articles
  ADD COLUMN IF NOT EXISTS is_pinned boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS articles_pinned_published_idx
  ON public.articles (is_pinned DESC, published_at DESC NULLS LAST, created_at DESC)
  WHERE status = 'published' AND deleted_at IS NULL;
