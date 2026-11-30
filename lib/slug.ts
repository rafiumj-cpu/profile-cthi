import "server-only"

import { z } from "zod"

import { createSupabaseAdminClient } from "@/lib/supabase/admin"

export const slugSchema = z
  .string()
  .trim()
  .max(180)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung."
  )

export class SlugError extends Error {}

export function slugify(value: string, fallback = "konten") {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

  return slug || fallback
}

export async function getUniqueSlug(
  table: "articles" | "activities" | "products" | "categories" | "tags",
  value: string,
  options: { excludeId?: string; fallback?: string } = {}
) {
  const baseSlug = slugify(value, options.fallback)
  const admin = createSupabaseAdminClient()
  const { data, error } = await admin
    .from(table)
    .select("id, slug")
    .like("slug", `${baseSlug}%`)

  if (error) {
    console.error(`Failed to check ${table} slug uniqueness`, error)
    throw new SlugError("Slug tidak dapat diverifikasi.")
  }

  const takenSlugs = new Set(
    (data ?? [])
      .filter((row) => row.id !== options.excludeId)
      .map((row) => row.slug)
  )

  if (!takenSlugs.has(baseSlug)) {
    return baseSlug
  }

  for (let suffix = 2; suffix <= 1000; suffix += 1) {
    const candidate = `${baseSlug}-${suffix}`
    if (!takenSlugs.has(candidate)) {
      return candidate
    }
  }

  throw new SlugError("Tidak dapat membuat slug unik dari teks ini.")
}
