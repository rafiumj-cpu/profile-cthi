import "server-only"

import { z } from "zod"

import { getSupabasePublicEnv } from "@/lib/env"
import { fetchPublicTable } from "@/lib/supabase/public-rest"
import { formatTitleCase } from "@/lib/title-case"

const publicActivityBaseSchema = z.object({
  id: z.uuid(),
  title: z.string().transform(formatTitleCase),
  slug: z.string(),
  event_date: z.iso.date(),
  location: z.string().nullable(),
  description: z.string().nullable(),
  cover_url: z.string().nullable(),
  video_url: z.string().nullable(),
  status: z.literal("published"),
  is_pinned: z.boolean().optional(),
  created_at: z.string(),
})

const publicActivitySchema = publicActivityBaseSchema.extend({
  activity_photos: z
    .array(
      z.object({
        id: z.uuid(),
        photo_path: z.string(),
        caption: z.string().nullable(),
        sort_order: z.number().int(),
      })
    )
    .optional(),
  activity_products: z
    .array(
      z.object({
        product_id: z.uuid(),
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

const publicYearSchema = z.object({ event_date: z.iso.date() })
const publicActivitySitemapSchema = z.object({
  slug: z.string(),
  event_date: z.iso.date(),
})

export type PublicActivity = z.infer<typeof publicActivitySchema> & {
  photos: Array<{
    id: string
    path: string
    url: string
    caption: string
    sort_order: number
  }>
}

async function fetchPublicRows<Row>(
  query: URLSearchParams,
  schema: z.ZodType<Row>,
  range?: { from: number; to: number },
  onError?: (status: number, body: string) => never | void
) {
  return fetchPublicTable("activities", query, schema, "activities", {
    range,
    errorMessage: "Daftar kegiatan tidak dapat dimuat.",
    onError,
  })
}

function getPublicPhotoUrl(path: string) {
  const { NEXT_PUBLIC_SUPABASE_URL } = getSupabasePublicEnv()
  const encodedPath = path.split("/").map(encodeURIComponent).join("/")
  return new URL(
    `/storage/v1/object/public/media/${encodedPath}`,
    NEXT_PUBLIC_SUPABASE_URL
  ).toString()
}

function mapActivity(
  row: z.infer<typeof publicActivitySchema>
): PublicActivity {
  return {
    ...row,
    photos: (row.activity_photos ?? [])
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((photo) => ({
        id: photo.id,
        path: photo.photo_path,
        url: getPublicPhotoUrl(photo.photo_path),
        caption: photo.caption ?? "",
        sort_order: photo.sort_order,
      })),
  }
}

export async function getPublicActivities(
  year?: number,
  {
    page = 1,
    pageSize = 1000,
    prioritizePinned = false,
  }: { page?: number; pageSize?: number; prioritizePinned?: boolean } = {}
) {
  const query = new URLSearchParams({
    select:
      "id,title,slug,event_date,location,description,cover_url,video_url,status,is_pinned,created_at",
    status: "eq.published",
    order: prioritizePinned
      ? "is_pinned.desc,event_date.desc,created_at.desc"
      : "event_date.desc,created_at.desc",
  })
  if (year && Number.isInteger(year) && year >= 1900 && year <= 9999) {
    query.set("event_date", `gte.${year}-01-01`)
    query.set("and", `(event_date.lte.${year}-12-31)`)
  }

  const from = (page - 1) * pageSize
  const { data } = await fetchPublicRows(query, publicActivityBaseSchema, {
    from,
    to: from + pageSize - 1,
  })
  return data
}

export async function getPublicActivitySitemapEntries(
  page: number,
  pageSize: number
) {
  const query = new URLSearchParams({
    select: "slug,event_date",
    status: "eq.published",
    order: "event_date.desc,created_at.desc",
  })
  const from = (page - 1) * pageSize
  return fetchPublicRows(query, publicActivitySitemapSchema, {
    from,
    to: from + pageSize - 1,
  })
}

export async function getPublicActivityYears() {
  const query = new URLSearchParams({
    select: "event_date",
    status: "eq.published",
    order: "event_date.desc",
  })
  const { data } = await fetchPublicRows(query, publicYearSchema, {
    from: 0,
    to: 999,
  })
  return [
    ...new Set(data.map(({ event_date }) => Number(event_date.slice(0, 4)))),
  ].sort((a, b) => b - a)
}

export async function getPublicActivityBySlug(slug: string) {
  const baseSelect =
    "id,title,slug,event_date,location,description,cover_url,video_url,status,created_at,activity_photos(id,photo_path,caption,sort_order)"
  const fullSelect = `${baseSelect},activity_products(product_id,products(id,name,slug,summary,image_url,price))`

  const buildQuery = (select: string) =>
    new URLSearchParams({
      select,
      slug: `eq.${slug}`,
      status: "eq.published",
      "activity_photos.order": "sort_order.asc",
      limit: "1",
    })

  try {
    const { data } = await fetchPublicRows(
      buildQuery(fullSelect),
      publicActivitySchema,
      undefined,
      (_status, body) => {
        if (body.includes("activity_products")) {
          throw new Error("MISSING_ACTIVITY_PRODUCTS_RELATION")
        }
      }
    )
    return data[0] ? mapActivity(data[0]) : null
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "MISSING_ACTIVITY_PRODUCTS_RELATION"
    ) {
      const { data } = await fetchPublicRows(
        buildQuery(baseSelect),
        publicActivitySchema
      )
      return data[0] ? mapActivity(data[0]) : null
    }
    throw error
  }
}
