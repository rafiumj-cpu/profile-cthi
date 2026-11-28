import "server-only"

import { z } from "zod"

import { getSupabasePublicEnv } from "@/lib/env"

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
})

const productSitemapSchema = z.object({
  slug: z.string(),
  updated_at: z.string(),
})

export type PublicProduct = z.infer<typeof publicProductSchema>
export type PublicProductArticle = z.infer<typeof publicProductArticleSchema>

const productSelect =
  "id,name,slug,summary,description,image_url,price,order_url,status,created_at,updated_at"
const productDetailSelect =
  `${productSelect},article_products(articles(id,title,slug,excerpt,cover_url,status,published_at))`

async function fetchPublicProducts<Row>(
  query: URLSearchParams,
  schema: z.ZodType<Row>,
  range?: { from: number; to: number }
) {
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } =
    getSupabasePublicEnv()
  const url = new URL("/rest/v1/products", NEXT_PUBLIC_SUPABASE_URL)
  url.search = query.toString()
  const headers = new Headers({
    apikey: NEXT_PUBLIC_SUPABASE_ANON_KEY,
    Authorization: `Bearer ${NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
  })

  if (range) {
    headers.set("Range-Unit", "items")
    headers.set("Range", `${range.from}-${range.to}`)
    headers.set("Prefer", "count=exact")
  }

  const response = await fetch(url, {
    headers,
    next: { revalidate: 60, tags: ["products"] },
  })
  if (!response.ok) {
    const body = await response.text()
    if (response.status === 404 && body.includes('"PGRST205"')) {
      console.error(
        "Products schema is missing from the Supabase API. Apply the products migration and reload the schema cache.",
        body
      )
      throw new Error(
        "Tabel katalog produk belum tersedia di Supabase. Terapkan migrasi produk, lalu muat ulang schema cache API."
      )
    }
    console.error("Public products request failed", body)
    throw new Error("Katalog produk tidak dapat dimuat.")
  }

  const parsed = z.array(schema).safeParse(await response.json())
  if (!parsed.success) {
    console.error("Public products response has an invalid shape", parsed.error)
    throw new Error("Data produk tidak valid.")
  }
  const rawTotal = response.headers.get("content-range")?.split("/")[1]
  return {
    data: parsed.data,
    total: rawTotal && rawTotal !== "*" ? Number(rawTotal) : parsed.data.length,
  }
}

export async function getPublicProducts({
  page = 1,
  pageSize = 9,
  search,
}: {
  page?: number
  pageSize?: number
  search?: string
} = {}) {
  const query = new URLSearchParams({
    select: productSelect,
    status: "eq.published",
    deleted_at: "is.null",
    order: "created_at.desc",
  })
  if (search?.trim()) query.set("name", `ilike.*${search.trim()}*`)
  const from = (page - 1) * pageSize
  return fetchPublicProducts(query, publicProductSchema, {
    from,
    to: from + pageSize - 1,
  })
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
