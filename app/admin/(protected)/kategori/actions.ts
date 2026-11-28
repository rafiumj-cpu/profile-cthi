"use server"

import { revalidatePath, updateTag } from "next/cache"
import { z } from "zod"

import { requireStaff } from "@/lib/auth"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export type TaxonomyActionState = {
  message?: string
  success?: boolean
}

const taxonomyTypeSchema = z.enum(["categories", "tags"])
const taxonomyIdSchema = z.uuid()
const taxonomyNameSchema = z.string().trim().min(1, "Nama wajib diisi.").max(80)

function slugify(value: string) {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

  return slug || "konten"
}

export async function saveTaxonomy(
  _previousState: TaxonomyActionState,
  formData: FormData
): Promise<TaxonomyActionState> {
  await requireStaff()
  const type = taxonomyTypeSchema.safeParse(formData.get("type"))
  const name = taxonomyNameSchema.safeParse(formData.get("name"))
  const rawId = formData.get("id")
  const id = rawId ? taxonomyIdSchema.safeParse(rawId) : null

  if (!type.success) return { message: "Jenis data tidak valid." }
  if (!name.success) {
    return { message: name.error.issues[0]?.message ?? "Nama tidak valid." }
  }
  if (id && !id.success) return { message: "ID data tidak valid." }

  const table = type.data
  const recordId = id?.success ? id.data : undefined
  const baseSlug = slugify(name.data)
  const supabase = await createSupabaseServerClient()
  let slug = baseSlug

  for (let suffix = 1; suffix <= 1000; suffix += 1) {
    const candidate = suffix === 1 ? baseSlug : `${baseSlug}-${suffix}`
    let query = supabase.from(table).select("id").eq("slug", candidate)
    if (recordId) query = query.neq("id", recordId)
    const { data: existing, error: lookupError } = await query.maybeSingle()
    if (lookupError) {
      console.error(`Failed to check ${table} slug`, lookupError)
      return { message: "Slug tidak dapat diverifikasi." }
    }
    if (!existing) {
      slug = candidate
      break
    }
    if (suffix === 1000) {
      return { message: "Tidak dapat membuat slug unik dari nama ini." }
    }
  }

  const mutation = recordId
    ? await supabase.from(table).update({ name: name.data, slug }).eq("id", recordId)
    : await supabase.from(table).insert({ name: name.data, slug })

  if (mutation.error) {
    console.error(`Failed to save ${table} record`, mutation.error)
    if (mutation.error.code === "23505") {
      return { message: "Nama ini baru saja dipakai. Coba simpan lagi." }
    }
    return { message: "Data tidak dapat disimpan." }
  }

  revalidatePath("/admin/kategori")
  revalidatePath("/admin/artikel")
  revalidatePath("/artikel")
  updateTag("articles")
  updateTag("article-categories")
  updateTag("article-tags")
  return { message: "Data berhasil disimpan.", success: true }
}

export async function deleteTaxonomy(
  _previousState: TaxonomyActionState,
  formData: FormData
): Promise<TaxonomyActionState> {
  await requireStaff()
  const type = taxonomyTypeSchema.safeParse(formData.get("type"))
  const id = taxonomyIdSchema.safeParse(formData.get("id"))
  if (!type.success || !id.success) {
    return { message: "Data yang akan dihapus tidak valid." }
  }

  const { error } = await (await createSupabaseServerClient())
    .from(type.data)
    .delete()
    .eq("id", id.data)

  if (error) {
    console.error(`Failed to delete ${type.data} record`, error)
    return { message: "Data tidak dapat dihapus." }
  }

  revalidatePath("/admin/kategori")
  revalidatePath("/admin/artikel")
  revalidatePath("/artikel")
  updateTag("articles")
  updateTag("article-categories")
  updateTag("article-tags")
  return { message: "Data berhasil dihapus.", success: true }
}
