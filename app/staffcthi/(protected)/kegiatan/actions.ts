"use server"

import { revalidatePath, updateTag } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import { requireStaff } from "@/lib/auth"
import {
  extractMediaStoragePath,
  getImageExtension,
  MediaValidationError,
  validateImageFile,
} from "@/lib/media"
import { getUniqueSlug, SlugError, slugSchema } from "@/lib/slug"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { formatTitleCase } from "@/lib/title-case"

export type ActivityActionState = {
  message?: string
  success?: boolean
}

const MAX_PINNED_ACTIVITIES = 2
const activityIdSchema = z.uuid()

const activitySchema = z.object({
  title: z.string().trim().min(1, "Judul kegiatan wajib diisi.").max(200),
  slug: z.string().trim().max(220),
  eventDate: z.iso.date("Tanggal kegiatan tidak valid."),
  location: z.string().trim().max(200),
  description: z.string().trim().max(10000),
  videoUrl: z.preprocess(
    (value) => (typeof value === "string" && !value.trim() ? null : value),
    z
      .url()
      .refine((value) => {
        const url = new URL(value)
        return (
          url.protocol === "https:" &&
          [
            "youtube.com",
            "www.youtube.com",
            "m.youtube.com",
            "youtu.be",
          ].includes(url.hostname)
        )
      }, "URL video harus berasal dari YouTube.")
      .nullable()
  ),
  status: z.enum(["draft", "published"]),
  isPinned: z.boolean(),
  productIds: z.array(z.uuid()).max(100),
})

const photoListSchema = z
  .array(
    z.object({
      path: z.string().trim().min(1).max(300),
      caption: z.string().trim().max(300),
      sort_order: z.number().int().min(0).max(29),
    })
  )
  .max(30, "Maksimal 30 foto untuk setiap kegiatan.")

export async function uploadActivityPhoto(formData: FormData) {
  const staff = await requireStaff()
  let file: File | null
  try {
    file = await validateImageFile(formData.get("photo"), { required: true })
  } catch (error) {
    if (error instanceof MediaValidationError) {
      return { error: error.message }
    }
    throw error
  }

  if (!file) {
    return { error: "Pilih foto terlebih dahulu." }
  }

  const supabase = await createSupabaseServerClient()
  const extension = getImageExtension(file)
  const path = `activities/${staff.id}/${crypto.randomUUID()}.${extension}`
  const { data, error } = await supabase.storage
    .from("media")
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    })

  if (error) {
    console.error("Failed to upload activity photo", error)
    return { error: "Foto tidak dapat diunggah. Silakan coba kembali." }
  }
  const { data: publicUrl } = supabase.storage
    .from("media")
    .getPublicUrl(data.path)
  return { path: data.path, url: publicUrl.publicUrl }
}

export async function removeActivityUpload(formData: FormData) {
  const staff = await requireStaff()
  const path = formData.get("path")
  if (
    typeof path !== "string" ||
    !path.startsWith(`activities/${staff.id}/`) ||
    !/^activities\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(path)
  ) {
    return { error: "Foto sementara tidak valid." }
  }

  const { error } = await (
    await createSupabaseServerClient()
  ).storage
    .from("media")
    .remove([path])
  if (error) {
    console.error("Failed to remove unused uploaded activity photo", error)
    return { error: "Foto tidak dapat dihapus dari penyimpanan." }
  }
  return { success: true }
}

function invalidateActivities(...slugs: Array<string | undefined | null>) {
  updateTag("activities")
  revalidatePath("/")
  revalidatePath("/kegiatan")
  revalidatePath("/staffcthi/kegiatan")
  for (const slug of new Set(
    slugs.filter((value): value is string => Boolean(value))
  )) {
    revalidatePath(`/kegiatan/${slug}`)
  }
}

export async function saveActivity(
  _previousState: ActivityActionState,
  formData: FormData
): Promise<ActivityActionState> {
  const staff = await requireStaff()
  const rawId = formData.get("activityId")
  const activityId = rawId === "" ? null : activityIdSchema.safeParse(rawId)
  if (activityId && !activityId.success) {
    return { message: "ID kegiatan tidak valid." }
  }

  const parsed = activitySchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    eventDate: formData.get("eventDate"),
    location: formData.get("location") ?? "",
    description: formData.get("description") ?? "",
    videoUrl: formData.get("videoUrl") ?? "",
    status: formData.get("status"),
    isPinned:
      formData.get("isPinned") === "true" ||
      formData.get("isPinned") === "on",
    productIds: formData.getAll("productIds"),
  })
  if (!parsed.success) {
    return {
      message:
        parsed.error.issues[0]?.message ?? "Periksa kembali data kegiatan.",
    }
  }

  let photosInput: unknown
  try {
    photosInput = JSON.parse(String(formData.get("photos") ?? "[]"))
  } catch {
    return { message: "Data foto kegiatan tidak valid." }
  }
  const photosResult = photoListSchema.safeParse(photosInput)
  if (!photosResult.success) {
    return {
      message:
        photosResult.error.issues[0]?.message ?? "Data foto tidak valid.",
    }
  }
  const photos = photosResult.data
  const photoPaths = photos.map((photo) => photo.path)
  if (new Set(photoPaths).size !== photoPaths.length) {
    return {
      message: "Foto yang sama tidak dapat ditambahkan lebih dari sekali.",
    }
  }
  if (photos.some((photo, index) => photo.sort_order !== index)) {
    return {
      message: "Urutan foto tidak valid. Muat ulang halaman dan coba lagi.",
    }
  }

  const rawCoverPath = formData.get("coverPath")
  const coverPath = typeof rawCoverPath === "string" ? rawCoverPath : ""
  if (parsed.data.status === "published" && !coverPath) {
    return { message: "Pilih foto sampul sebelum menerbitkan kegiatan." }
  }
  if (coverPath && !photoPaths.includes(coverPath)) {
    return { message: "Foto sampul harus dipilih dari foto kegiatan." }
  }

  const supabase = await createSupabaseServerClient()
  const productIds = [...new Set(parsed.data.productIds)]
  if (productIds.length) {
    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("id")
      .in("id", productIds)
      .is("deleted_at", null)
    if (productsError) {
      console.error(
        "Failed to validate linked activity products",
        productsError
      )
      return { message: "Produk terkait tidak dapat diverifikasi." }
    }
    if (products.length !== productIds.length) {
      return { message: "Salah satu produk terkait tidak tersedia." }
    }
  }

  const activityIdValue = activityId?.success ? activityId.data : undefined
  const [
    { data: existingActivity, error: existingError },
    { data: oldPhotos, error: photosError },
  ] = activityIdValue
    ? await Promise.all([
        supabase
          .from("activities")
          .select("id,slug")
          .eq("id", activityIdValue)
          .maybeSingle(),
        supabase
          .from("activity_photos")
          .select("photo_path")
          .eq("activity_id", activityIdValue),
      ])
    : [
        { data: null, error: null },
        { data: [], error: null },
      ]

  if (existingError || photosError) {
    console.error(
      "Failed to read activity before saving",
      existingError ?? photosError
    )
    return { message: "Data kegiatan saat ini tidak dapat dibaca." }
  }
  if (activityIdValue && !existingActivity) {
    return { message: "Kegiatan tidak ditemukan." }
  }

  const oldPaths = new Set(
    (oldPhotos ?? []).map(({ photo_path }) => photo_path)
  )
  const userPhotoPrefix = `activities/${staff.id}/`
  if (
    photos.some(
      ({ path }) =>
        !oldPaths.has(path) &&
        (!path.startsWith(userPhotoPrefix) ||
          !/^activities\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(
            path
          ))
    )
  ) {
    return {
      message: "Foto harus diunggah oleh akun Anda atau sudah terpasang.",
    }
  }

  let slug: string
  try {
    const slugResult = parsed.data.slug
      ? slugSchema.safeParse(parsed.data.slug)
      : null
    if (slugResult && !slugResult.success) {
      return {
        message: slugResult.error.issues[0]?.message ?? "Slug tidak valid.",
      }
    }
    slug = await getUniqueSlug(
      "activities",
      slugResult?.success ? slugResult.data : parsed.data.title,
      { excludeId: activityIdValue, fallback: "kegiatan" }
    )
  } catch (error) {
    if (error instanceof SlugError) {
      return { message: error.message }
    }
    throw error
  }

  const coverUrl = coverPath
    ? supabase.storage.from("media").getPublicUrl(coverPath).data.publicUrl
    : null

  if (parsed.data.isPinned) {
    let pinCountQuery = supabase
      .from("activities")
      .select("id", { count: "exact", head: true })
      .eq("is_pinned", true)
    if (activityIdValue) {
      pinCountQuery = pinCountQuery.neq("id", activityIdValue)
    }
    const { count: pinnedCount, error: pinCountError } = await pinCountQuery
    if (pinCountError) {
      console.error("Failed to count pinned activities", pinCountError)
      return { message: "Gagal memeriksa jumlah kegiatan yang di-pin." }
    }
    if ((pinnedCount ?? 0) >= MAX_PINNED_ACTIVITIES) {
      return {
        message: `Maksimal ${MAX_PINNED_ACTIVITIES} kegiatan yang dapat di-pin di beranda. Lepas pin kegiatan lain terlebih dahulu.`,
      }
    }
  }

  const { data: savedId, error: saveError } = await supabase.rpc(
    "save_activity",
    {
      p_activity_id: activityIdValue ?? null,
      p_title: formatTitleCase(parsed.data.title),
      p_slug: slug,
      p_event_date: parsed.data.eventDate,
      p_location: parsed.data.location || null,
      p_description: parsed.data.description || null,
      p_cover_url: coverUrl,
      p_video_url: parsed.data.videoUrl,
      p_status: parsed.data.status,
      p_photos: photos.map(({ path, caption, sort_order }) => ({
        photo_path: path,
        caption,
        sort_order,
      })),
    }
  )

  if (saveError || !savedId) {
    console.error("Failed to save activity", saveError)
    return {
      message:
        saveError?.code === "23505"
          ? "Slug kegiatan sudah digunakan. Ubah slug atau judul."
          : "Kegiatan tidak dapat disimpan. Coba lagi.",
    }
  }

  const { error: pinUpdateError } = await supabase
    .from("activities")
    .update({ is_pinned: parsed.data.isPinned })
    .eq("id", savedId)
  if (pinUpdateError) {
    console.error("Failed to update activity pin status", pinUpdateError)
  }

  const { error: productsError } = await supabase.rpc(
    "replace_activity_products",
    {
      p_activity_id: savedId,
      p_product_ids: productIds,
    }
  )
  const productsUpdated = !productsError
  if (productsError) {
    console.error("Failed to replace activity product links", productsError)
  }

  invalidateActivities(existingActivity?.slug, slug)
  revalidatePath(`/staffcthi/kegiatan/${savedId}`)
  const removedPaths = [...oldPaths].filter(
    (path) => !photoPaths.includes(path)
  )
  if (removedPaths.length) {
    const { error } = await supabase.storage.from("media").remove(removedPaths)
    if (error) {
      console.error("Failed to remove activity photos no longer in use", error)
      return {
        success: true,
        message: productsUpdated
          ? "Kegiatan tersimpan, tetapi sebagian foto yang dilepas gagal dihapus."
          : "Kegiatan tersimpan, tetapi relasi produk dan sebagian foto yang dilepas gagal diperbarui.",
      }
    }
  }

  if (!productsUpdated) {
    return {
      success: true,
      message:
        "Kegiatan tersimpan, tetapi relasi produk tidak dapat diperbarui.",
    }
  }

  redirect("/staffcthi/kegiatan")
}

export async function deleteActivity(
  _previousState: ActivityActionState,
  formData: FormData
): Promise<ActivityActionState> {
  await requireStaff()
  const id = activityIdSchema.safeParse(formData.get("activityId"))
  if (!id.success) return { message: "ID kegiatan tidak valid." }

  const supabase = await createSupabaseServerClient()
  const [
    { data: activity, error: activityError },
    { data: photos, error: photosError },
  ] = await Promise.all([
    supabase
      .from("activities")
      .select("slug,cover_url")
      .eq("id", id.data)
      .maybeSingle(),
    supabase
      .from("activity_photos")
      .select("photo_path")
      .eq("activity_id", id.data),
  ])
  if (activityError || photosError) {
    console.error(
      "Failed to load activity media before delete",
      activityError ?? photosError
    )
    return { message: "Data kegiatan tidak dapat dibaca sebelum dihapus." }
  }
  if (!activity) return { message: "Kegiatan tidak ditemukan." }

  const paths = new Set(
    (photos ?? [])
      .map(({ photo_path }) => photo_path)
      .filter((path) =>
        /^activities\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(path)
      )
  )
  const coverPath = extractMediaStoragePath(activity.cover_url, "activities")
  if (coverPath) paths.add(coverPath)

  if (paths.size) {
    const { error } = await supabase.storage.from("media").remove([...paths])
    if (error) {
      console.error("Failed to remove activity media before delete", error)
      return {
        message:
          "Foto kegiatan gagal dihapus dari Storage. Data kegiatan belum dihapus.",
      }
    }
  }

  const { error: deleteError } = await supabase
    .from("activities")
    .delete()
    .eq("id", id.data)
  if (deleteError) {
    console.error("Failed to delete activity", deleteError)
    return {
      message: "Foto terhapus, tetapi data kegiatan tidak dapat dihapus.",
    }
  }

  invalidateActivities(activity.slug)
  return { success: true, message: "Kegiatan dan foto berhasil dihapus." }
}

export async function toggleActivityPin(
  _previousState: ActivityActionState,
  formData: FormData
): Promise<ActivityActionState> {
  await requireStaff()
  const id = activityIdSchema.safeParse(formData.get("activityId"))
  if (!id.success) return { message: "ID kegiatan tidak valid." }

  const nextPinned = formData.get("nextPinned") === "true"
  const supabase = await createSupabaseServerClient()
  if (nextPinned) {
    const { count: pinnedCount, error: pinCountError } = await supabase
      .from("activities")
      .select("id", { count: "exact", head: true })
      .eq("is_pinned", true)
      .neq("id", id.data)
    if (pinCountError) {
      console.error("Failed to count pinned activities", pinCountError)
      return { message: "Gagal memeriksa jumlah kegiatan yang di-pin." }
    }
    if ((pinnedCount ?? 0) >= MAX_PINNED_ACTIVITIES) {
      return {
        message: `Maksimal ${MAX_PINNED_ACTIVITIES} kegiatan yang dapat di-pin di beranda. Lepas pin kegiatan lain terlebih dahulu.`,
      }
    }
  }

  const { data: updatedActivity, error } = await supabase
    .from("activities")
    .update({ is_pinned: nextPinned })
    .eq("id", id.data)
    .select("id, slug")
    .maybeSingle()

  if (error) {
    console.error("Failed to toggle activity pin", error)
    return { message: "Status highlight kegiatan tidak dapat diperbarui." }
  }
  if (!updatedActivity) {
    return { message: "Kegiatan tidak ditemukan." }
  }

  invalidateActivities(updatedActivity.slug)
  return {}
}
