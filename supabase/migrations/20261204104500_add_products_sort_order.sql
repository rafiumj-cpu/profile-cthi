ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;

WITH ordered AS (
  SELECT
    id,
    row_number() OVER (ORDER BY is_pinned DESC, created_at DESC, id ASC) AS seq
  FROM public.products
  WHERE deleted_at IS NULL
)
UPDATE public.products AS p
SET sort_order = ordered.seq
FROM ordered
WHERE p.id = ordered.id
  AND p.sort_order = 0;

DROP INDEX IF EXISTS public.products_pinned_created_idx;

CREATE INDEX IF NOT EXISTS products_pinned_order_idx
  ON public.products (is_pinned DESC, sort_order ASC, created_at DESC)
  WHERE status = 'published' AND deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS products_active_order_idx
  ON public.products (is_pinned DESC, sort_order ASC, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE OR REPLACE FUNCTION public.reorder_products(
  p_product_ids uuid[]
)
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_total integer;
  v_distinct integer;
BEGIN
  IF NOT (SELECT public.is_staff()) THEN
    RAISE EXCEPTION 'Staff access required';
  END IF;

  IF p_product_ids IS NULL OR pg_catalog.coalesce(pg_catalog.array_length(p_product_ids, 1), 0) = 0 THEN
    RETURN;
  END IF;

  IF pg_catalog.array_length(p_product_ids, 1) > 1000 THEN
    RAISE EXCEPTION 'Too many products to reorder';
  END IF;

  SELECT
    pg_catalog.count(*),
    pg_catalog.count(DISTINCT elem)
  INTO v_total, v_distinct
  FROM pg_catalog.unnest(p_product_ids) AS elem;

  IF EXISTS (
    SELECT 1
    FROM pg_catalog.unnest(p_product_ids) AS elem
    WHERE elem IS NULL
  ) OR v_total <> v_distinct THEN
    RAISE EXCEPTION 'Invalid duplicate or null product IDs';
  END IF;

  UPDATE public.products AS p
  SET sort_order = ordered.position::integer
  FROM pg_catalog.unnest(p_product_ids) WITH ORDINALITY AS ordered(id, position)
  WHERE p.id = ordered.id
    AND p.deleted_at IS NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.reorder_products(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reorder_products(uuid[]) TO authenticated;

NOTIFY pgrst, 'reload schema';
