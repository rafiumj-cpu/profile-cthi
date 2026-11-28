import "server-only"

import { generateHTML } from "@tiptap/html"
import ImageExtension from "@tiptap/extension-image"
import StarterKit from "@tiptap/starter-kit"
import sanitizeHtml from "sanitize-html"
import { z } from "zod"

import { isArticleDocument } from "@/lib/article-content"
import { getSupabasePublicEnv } from "@/lib/env"

const jsonContentSchema = z.json()

const publicArticleSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  slug: z.string(),
  excerpt: z.string().nullable(),
  content: jsonContentSchema,
  cover_url: z.string().nullable(),
  category_id: z.uuid().nullable(),
  status: z.literal("published"),
  published_at: z.string().nullable(),
  meta_title: z.string().nullable(),
  meta_description: z.string().nullable(),
  created_at: z.string(),
  categories: z
    .object({ name: z.string(), slug: z.string() })
    .nullable()
    .optional(),
  article_tags: z
    .array(
      z.object({
        tag_id: z.uuid(),
        tags: z.object({ name: z.string(), slug: z.string() }).nullable(),
      })
    )
    .optional(),
  article_products: z
    .array(
      z.object({
        products: z
          .object({
            id: z.uuid(),
            name: z.string(),
            slug: z.string(),
            summary: z.string().nullable(),
            image_url: z.string().nullable(),
            price: z.number().int(),
          })
          .nullable(),
      })
    )
    .optional(),
})

const categorySchema = z.object({
  id: z.uuid(),
  name: z.string(),
  slug: z.string(),
})

const publicArticleSitemapSchema = z.object({
  slug: z.string(),
  published_at: z.string().nullable(),
  created_at: z.string(),
})

const tagSchema = categorySchema

export type PublicArticle = z.infer<typeof publicArticleSchema>
export type ArticleCategory = z.infer<typeof categorySchema>
export type ArticleTag = z.infer<typeof tagSchema>

const publicArticleSelect =
  "id,title,slug,excerpt,content,cover_url,category_id,status,published_at,meta_title,meta_description,created_at,categories(name,slug),article_tags(tag_id,tags(name,slug))"
const publicArticleDetailSelect =
  `${publicArticleSelect},article_products(products(id,name,slug,summary,image_url,price))`

async function fetchPublicRows<Row>(
  table: string,
  query: URLSearchParams,
  schema: z.ZodType<Row>,
  tag: string,
  range?: { from: number; to: number }
) {
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } =
    getSupabasePublicEnv()
  const url = new URL(`/rest/v1/${table}`, NEXT_PUBLIC_SUPABASE_URL)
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
    next: { revalidate: 60, tags: [tag] },
  })

  if (!response.ok) {
    const body = await response.text()
    console.error(`Public ${table} request failed`, body)
    throw new Error(`Unable to load public ${table} data.`)
  }

  const rawData: unknown = await response.json()
  const parsed = z.array(schema).safeParse(rawData)
  if (!parsed.success) {
    console.error(`Public ${table} response has an invalid shape`, parsed.error)
    throw new Error(`Unable to validate public ${table} data.`)
  }

  return {
    data: parsed.data,
    total: parseContentRange(response.headers.get("content-range")),
  }
}

function parseContentRange(contentRange: string | null) {
  const total = contentRange?.split("/")[1]
  return total && total !== "*" ? Number(total) : 0
}

export async function getArticleCategories() {
  const query = new URLSearchParams({
    select: "id,name,slug",
    order: "name.asc",
  })

  return (
    await fetchPublicRows(
      "categories",
      query,
      categorySchema,
      "article-categories"
    )
  ).data
}

export async function getArticleTags() {
  const query = new URLSearchParams({
    select: "id,name,slug",
    order: "name.asc",
  })

  return (
    await fetchPublicRows("tags", query, tagSchema, "article-tags")
  ).data
}

async function getPublicTagId(slug: string) {
  const query = new URLSearchParams({
    select: "id",
    slug: `eq.${slug}`,
    limit: "1",
  })
  const idSchema = z.object({ id: z.uuid() })
  const rows = await fetchPublicRows(
    "tags",
    query,
    idSchema,
    "article-tags"
  )

  return rows.data[0]?.id ?? null
}

export async function getPublicArticles({
  page,
  pageSize,
  search,
  category,
  tag,
}: {
  page: number
  pageSize: number
  search?: string
  category?: string
  tag?: string
}) {
  let tagId: string | null = null
  if (tag) {
    tagId = await getPublicTagId(tag)
    if (!tagId) {
      return { articles: [], total: 0 }
    }
  }

  const query = new URLSearchParams({
    select: publicArticleSelect,
    status: "eq.published",
    deleted_at: "is.null",
    order: "published_at.desc.nullslast,created_at.desc",
  })

  if (search?.trim()) {
    query.set("title", `ilike.*${search.trim()}*`)
  }

  if (category) {
    query.set("categories.slug", `eq.${category}`)
    query.set(
      "select",
      publicArticleSelect.replace(
        "categories(name,slug)",
        "categories!inner(name,slug)"
      )
    )
  }

  if (tag) {
    query.set(
      "select",
      query
        .get("select")!
        .replace(
          "article_tags(tag_id,tags(name,slug))",
          "article_tags!inner(tag_id,tags(name,slug))"
        )
    )
    query.set("article_tags.tag_id", `eq.${tagId!}`)
  }

  const from = (page - 1) * pageSize
  const result = await fetchPublicRows(
    "articles",
    query,
    publicArticleSchema,
    "articles",
    { from, to: from + pageSize - 1 }
  )

  return { articles: result.data, total: result.total }
}

export async function getPublicArticleSitemapEntries(
  page: number,
  pageSize: number
) {
  const query = new URLSearchParams({
    select: "slug,published_at,created_at",
    status: "eq.published",
    deleted_at: "is.null",
    order: "published_at.desc.nullslast,created_at.desc",
  })
  const from = (page - 1) * pageSize

  return fetchPublicRows(
    "articles",
    query,
    publicArticleSitemapSchema,
    "articles",
    { from, to: from + pageSize - 1 }
  )
}

export async function getPublicArticleBySlug(slug: string) {
  const query = new URLSearchParams({
    select: publicArticleDetailSelect,
    slug: `eq.${slug}`,
    status: "eq.published",
    deleted_at: "is.null",
    limit: "1",
  })
  const rows = await fetchPublicRows(
    "articles",
    query,
    publicArticleSchema,
    "articles"
  )

  return rows.data[0] ?? null
}

export async function getRelatedArticles(article: PublicArticle, limit = 3) {
  if (!article.category_id) {
    return []
  }

  const query = new URLSearchParams({
    select: publicArticleSelect,
    status: "eq.published",
    deleted_at: "is.null",
    category_id: `eq.${article.category_id}`,
    id: `neq.${article.id}`,
    order: "published_at.desc.nullslast",
    limit: String(limit),
  })
  const result = await fetchPublicRows(
    "articles",
    query,
    publicArticleSchema,
    "articles"
  )

  return result.data
}

const articleExtensions = [StarterKit, ImageExtension]

export function getSafeArticleHtml(content: unknown) {
  if (!isArticleDocument(content)) {
    console.error("Article content is not a valid Tiptap document")
    throw new Error("Unable to render invalid article content.")
  }

  const html = generateHTML(content, articleExtensions)

  return sanitizeHtml(html, {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags,
      "img",
      "h1",
      "h2",
      "u",
      "s",
    ],
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      a: ["href", "name", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https"] },
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        rel: "noopener noreferrer",
      }),
    },
  })
}

export function getArticleReadingTime(content: unknown) {
  const textParts: string[] = []
  function collectText(value: unknown) {
    if (Array.isArray(value)) {
      value.forEach(collectText)
    } else if (value && typeof value === "object") {
      const record = value as Record<string, unknown>
      if (typeof record.text === "string") {
        textParts.push(record.text)
      }
      if (record.content) {
        collectText(record.content)
      }
    }
  }
  collectText(content)
  const wordCount = textParts.join(" ").trim().split(/\s+/).filter(Boolean).length

  return Math.max(1, Math.ceil(wordCount / 200))
}
