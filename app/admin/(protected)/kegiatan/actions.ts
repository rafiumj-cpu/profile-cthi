"use server"

import { revalidatePath, updateTag } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import { requireStaff } from "@/lib/auth"
import { getSupabasePublicEnv } from "@/lib/env"
import { createSupabaseAdminClient } from "@/lib/supabase/admin"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export type ActivityActionState = {
  message?: string
  success?: boolean
}

const imageTypes = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const

const activityIdSchema = z.uuid()
const slugSchema = z
  .string()
  .trim()
  .max(180)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung."
  )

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

class ActivityMediaError extends Error {}

function slugify(value: string) {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

  return slug || "kegiatan"
}

async function getUniqueSlug(value: string, activityId?: string) {
  const admin = createSupabaseAdminClient()
  const baseSlug = slugify(value)

  for (let suffix = 1; suffix <= 1000; suffix += 1) {
    const candidate = suffix === 1 ? baseSlug : `${baseSlug}-${suffix}`
    const { data, error } = await admin
      .from("activities")
      .select("id")
      .eq("slug", candidate)
      .maybeSingle()
    if (error) {
      console.error("Failed to check activity slug uniqueness", error)
      throw new ActivityMediaError("Slug kegiatan tidak dapat diverifikasi.")
    }
    if (!data || data.id === activityId) {
      return candidate
    }
  }

  throw new ActivityMediaError("Tidak dapat membuat slug kegiatan yang unik.")
}

async function validateImage(file: FormDataEntryValue | null) {
  if (file === null || typeof file === "string" || file.size === 0) {
    throw new ActivityMediaError("Pilih foto terlebih dahulu.")
  }
  if (
    !(file instanceof File) ||
    !Object.hasOwn(imageTypes, file.type) ||
    file.size > 5 * 1024 * 1024
  ) {
    throw new ActivityMediaError(
      "Pilih foto JPG, PNG, atau WebP dengan ukuran maksimal 5 MB."
    )
  }

  const signature = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const valid =
    (file.type === "image/jpeg" &&
      signature[0] === 0xff &&
      signature[1] === 0xd8 &&
      signature[2] === 0xff) ||
    (file.type === "image/png" &&
      signature[0] === 0x89 &&
      signature[1] === 0x50 &&
      signature[2] === 0x4e &&
      signature[3] === 0x47 &&
      signature[4] === 0x0d &&
      signature[5] === 0x0a &&
      signature[6] === 0x1a &&
      signature[7] === 0x0a) ||
    (file.type === "image/webp" &&
      String.fromCharCode(...signature.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...signature.slice(8, 12)) === "WEBP")

  if (!valid) {
    throw new ActivityMediaError("Isi file bukan gambar JPG, PNG, atau WebP.")
  }
  return file
}

export async function uploadActivityPhoto(formData: FormData) {
  const staff = await requireStaff()
  let file: File
  try {
    file = await validateImage(formData.get("photo"))
  } catch (error) {
    if (error instanceof ActivityMediaError) {
      return { error: error.message }
    }
    throw error
  }

  const supabase = await createSupabaseServerClient()
  const extension = imageTypes[file.type as keyof typeof imageTypes]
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

function invalidateActivities(slug?: string) {
  updateTag("activities")
  revalidatePath("/kegiatan")
  revalidatePath("/admin/kegiatan")
  revalidatePath("/")
  if (slug) revalidatePath(`/kegiatan/${slug}`)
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
      slugResult?.success ? slugResult.data : parsed.data.title,
      activityIdValue
    )
  } catch (error) {
    if (error instanceof ActivityMediaError) {
      return { message: error.message }
    }
    throw error
  }

  const coverUrl = coverPath
    ? supabase.storage.from("media").getPublicUrl(coverPath).data.publicUrl
    : null
  const { data: savedId, error: saveError } = await supabase.rpc(
    "save_activity",
    {
      p_activity_id: activityIdValue ?? null,
      p_title: parsed.data.title,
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

  invalidateActivities(existingActivity?.slug)
  const removedPaths = [...oldPaths].filter(
    (path) => !photoPaths.includes(path)
  )
  if (removedPaths.length) {
    const { error } = await supabase.storage.from("media").remove(removedPaths)
    if (error) {
      console.error("Failed to remove activity photos no longer in use", error)
      return {
        success: true,
        message:
          "Kegiatan tersimpan, tetapi sebagian foto yang dilepas gagal dihapus.",
      }
    }
  }

  redirect("/admin/kegiatan")
}

function getActivityStoragePath(publicUrl: string | null) {
  if (!publicUrl) return null
  const parsed = z.url().safeParse(publicUrl)
  if (!parsed.success) return null

  const url = new URL(parsed.data)
  const { NEXT_PUBLIC_SUPABASE_URL } = getSupabasePublicEnv()
  const prefix = "/storage/v1/object/public/media/"
  if (
    url.origin !== new URL(NEXT_PUBLIC_SUPABASE_URL).origin ||
    !url.pathname.startsWith(prefix)
  ) {
    return null
  }
  const path = url.pathname.slice(prefix.length)
  return /^activities\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(
    path
  )
    ? path
    : null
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
  const coverPath = getActivityStoragePath(activity.cover_url)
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
