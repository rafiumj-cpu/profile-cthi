"use server"

import { revalidatePath, updateTag } from "next/cache"
import { z } from "zod"

import { requireStaff } from "@/lib/auth"
import { getUniqueSlug, SlugError } from "@/lib/slug"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export type TaxonomyActionState = {
  message?: string
  success?: boolean
  savedItem?: { id: string; name: string }
  deletedId?: string
}

const taxonomyTypeSchema = z.enum(["categories", "tags"])
const taxonomyIdSchema = z.uuid()
const taxonomyNameSchema = z
  .string()
  .trim()
  .min(1, "Nama wajib diisi.")
  .max(80)

function invalidateTaxonomy() {
  revalidatePath("/")
  revalidatePath("/staffcthi/kategori")
  revalidatePath("/staffcthi/artikel")
  revalidatePath("/artikel")
  updateTag("articles")
  updateTag("article-categories")
  updateTag("article-tags")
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
  let slug: string
  try {
    slug = await getUniqueSlug(table, name.data, { excludeId: recordId })
  } catch (error) {
    if (error instanceof SlugError) {
      return { message: error.message }
    }
    throw error
  }

  const supabase = await createSupabaseServerClient()
  const mutation = recordId
    ? await supabase
        .from(table)
        .update({ name: name.data, slug })
        .eq("id", recordId)
        .select("id, name")
        .single()
    : await supabase
        .from(table)
        .insert({ name: name.data, slug })
        .select("id, name")
        .single()

  if (mutation.error) {
    console.error(`Failed to save ${table} record`, mutation.error)
    if (mutation.error.code === "23505") {
      return { message: "Nama ini baru saja dipakai. Coba simpan lagi." }
    }
    return { message: "Data tidak dapat disimpan." }
  }

  invalidateTaxonomy()
  return {
    message: "Data berhasil disimpan.",
    success: true,
    savedItem: mutation.data,
  }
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

  invalidateTaxonomy()
  return {
    message: "Data berhasil dihapus.",
    success: true,
    deletedId: id.data,
  }
}
