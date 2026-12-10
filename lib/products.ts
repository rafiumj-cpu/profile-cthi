import "server-only"

import { z } from "zod"

import {
  fetchPublicTable,
  sanitizePostgrestIlike,
} from "@/lib/supabase/public-rest"

const publicProductArticleSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  slug: z.string(),
  excerpt: z.string().nullable(),
  cover_url: z.string().nullable(),
  status: z.literal("published"),
  published_at: z.string().nullable(),
})

const publicProductSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  slug: z.string(),
  summary: z.string().nullable(),
  description: z.string().nullable(),
  image_url: z.string().nullable(),
  price: z.number().int(),
  variants: z.unknown().optional(),
  is_pinned: z.boolean().optional(),
  sort_order: z.number().int().optional(),
  is_preorder: z.boolean().optional(),
  preorder_days: z.number().int().nullable().optional(),
  order_url: z.string().nullable(),
  status: z.literal("published"),
  created_at: z.string(),
  updated_at: z.string(),
  article_products: z
    .array(
      z.object({
        articles: publicProductArticleSchema.nullable(),
      })
    )
    .optional(),
  product_testimonials: z
    .array(
      z.object({
        id: z.uuid(),
        image_url: z.string().nullable(),
        video_url: z.string().nullable(),
        sort_order: z.number().int(),
      })
    )
    .optional(),
})

const productSitemapSchema = z.object({
  slug: z.string(),
  updated_at: z.string(),
})

export type PublicProduct = z.infer<typeof publicProductSchema>
export type PublicProductArticle = z.infer<typeof publicProductArticleSchema>

const productSelect =
  "id,name,slug,summary,description,image_url,price,variants,is_pinned,is_preorder,preorder_days,order_url,status,created_at,updated_at"
const productDetailSelect = `${productSelect},article_products(articles(id,title,slug,excerpt,cover_url,status,published_at)),product_testimonials(id,image_url,video_url,sort_order)`

async function fetchPublicProducts<Row>(
  query: URLSearchParams,
  schema: z.ZodType<Row>,
  range?: { from: number; to: number }
) {
  return fetchPublicTable("products", query, schema, "products", {
    range,
    errorMessage: "Katalog produk tidak dapat dimuat.",
    onError: (status, body) => {
      if (status === 404 && body.includes('"PGRST205"')) {
        console.error(
          "Products schema is missing from the Supabase API. Apply the products migration and reload the schema cache.",
          body
        )
        throw new Error(
          "Tabel katalog produk belum tersedia di Supabase. Terapkan migrasi produk, lalu muat ulang schema cache API."
        )
      }
      if (
        status === 400 &&
        body.includes('"42703"') &&
        body.includes("sort_order")
      ) {
        throw new Error("MISSING_PRODUCTS_SORT_ORDER")
      }
    },
  })
}

export async function getPublicProducts({
  page = 1,
  pageSize = 9,
  search,
  prioritizePinned = false,
}: {
  page?: number
  pageSize?: number
  search?: string
  prioritizePinned?: boolean
} = {}) {
  const safeSearch = search ? sanitizePostgrestIlike(search) : ""
  const from = (page - 1) * pageSize
  const buildQuery = (withSortOrder: boolean) => {
    const query = new URLSearchParams({
      select: productSelect,
      status: "eq.published",
      deleted_at: "is.null",
      order: withSortOrder
        ? prioritizePinned
          ? "is_pinned.desc,sort_order.asc,created_at.desc"
          : "sort_order.asc,created_at.desc"
        : prioritizePinned
          ? "is_pinned.desc,created_at.desc"
          : "created_at.desc",
    })
    if (safeSearch) query.set("name", `ilike.*${safeSearch}*`)
    return query
  }

  try {
    return await fetchPublicProducts(buildQuery(true), publicProductSchema, {
      from,
      to: from + pageSize - 1,
    })
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "MISSING_PRODUCTS_SORT_ORDER"
    ) {
      return fetchPublicProducts(buildQuery(false), publicProductSchema, {
        from,
        to: from + pageSize - 1,
      })
    }
    throw error
  }
}

export async function getPublicProductBySlug(slug: string) {
  const query = new URLSearchParams({
    select: productDetailSelect,
    slug: `eq.${slug}`,
    status: "eq.published",
    deleted_at: "is.null",
    "article_products.articles.order": "published_at.desc.nullslast",
    limit: "1",
  })
  const { data } = await fetchPublicProducts(query, publicProductSchema)
  return data[0] ?? null
}

export async function getPublicProductSitemapEntries(
  page: number,
  pageSize: number
) {
  const query = new URLSearchParams({
    select: "slug,updated_at",
    status: "eq.published",
    deleted_at: "is.null",
    order: "updated_at.desc",
  })
  const from = (page - 1) * pageSize
  return fetchPublicProducts(query, productSitemapSchema, {
    from,
    to: from + pageSize - 1,
  })
}
