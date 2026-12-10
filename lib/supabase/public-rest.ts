import "server-only"

import { z } from "zod"

import { getSupabasePublicEnv } from "@/lib/env"
import {
  fetchWithRetry,
  getFetchErrorDetails,
} from "@/lib/supabase/fetch-retry"

export function sanitizePostgrestIlike(value: string) {
  return value
    .trim()
    .replace(/[*%_,()\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function parseContentRange(contentRange: string | null, fallbackCount: number) {
  const total = contentRange?.split("/")[1]
  return total && total !== "*" ? Number(total) : fallbackCount
}

export async function fetchPublicTable<Row>(
  table: string,
  query: URLSearchParams | string,
  schema: z.ZodType<Row>,
  tag: string,
  options: {
    range?: { from: number; to: number }
    revalidate?: number
    errorMessage?: string
    onError?: (status: number, body: string) => never | void
  } = {}
) {
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } =
    getSupabasePublicEnv()
  const url = new URL(`/rest/v1/${table}`, NEXT_PUBLIC_SUPABASE_URL)
  url.search = typeof query === "string" ? query : query.toString()

  const headers = new Headers({
    apikey: NEXT_PUBLIC_SUPABASE_ANON_KEY,
    Authorization: `Bearer ${NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
  })

  if (options.range) {
    headers.set("Range-Unit", "items")
    headers.set("Range", `${options.range.from}-${options.range.to}`)
    headers.set("Prefer", "count=exact")
  }

  const useNoStore =
    options.revalidate === 0 || process.env.NODE_ENV === "development"

  let response: Response
  try {
    response = await fetchWithRetry(
      url,
      useNoStore
        ? {
            headers,
            cache: "no-store",
          }
        : {
            headers,
            next: { revalidate: options.revalidate ?? 60, tags: [tag] },
          }
    )
  } catch (error) {
    console.error(
      `Public ${table} network request failed`,
      getFetchErrorDetails(error)
    )
    throw new Error(
      options.errorMessage ??
        `Tidak dapat terhubung ke server untuk memuat data ${table}.`
    )
  }

  if (response.status === 416 && options.range) {
    return {
      data: [],
      total: parseContentRange(response.headers.get("content-range"), 0),
    }
  }

  if (!response.ok) {
    const body = await response.text()
    options.onError?.(response.status, body)
    console.error(`Public ${table} request failed (${response.status})`, body)
    throw new Error(
      options.errorMessage ?? `Unable to load public ${table} data.`
    )
  }

  const rawData: unknown = await response.json()
  const parsed = z.array(schema).safeParse(rawData)
  if (!parsed.success) {
    console.error(`Public ${table} response has an invalid shape`, parsed.error)
    throw new Error(`Unable to validate public ${table} data.`)
  }

  return {
    data: parsed.data,
    total: parseContentRange(
      response.headers.get("content-range"),
      parsed.data.length
    ),
  }
}
