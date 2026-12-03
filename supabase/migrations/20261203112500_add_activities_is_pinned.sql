ALTER TABLE public.activities
  ADD COLUMN IF NOT EXISTS is_pinned boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS activities_pinned_event_idx
  ON public.activities (is_pinned DESC, event_date DESC, created_at DESC)
  WHERE status = 'published';
