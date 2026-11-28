"use server"

import { revalidatePath, updateTag } from "next/cache"
import { z } from "zod"

import { requireStaff } from "@/lib/auth"
import { getSupabasePublicEnv } from "@/lib/env"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export type CompanyActionState = {
  message?: string
  success?: boolean
}

const optionalText = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? null : value),
  z.string().trim().nullable()
)

const optionalPersonName = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? null : value),
  z.string().trim().max(160).nullable()
)

const optionalBiography = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? null : value),
  z.string().trim().max(5000, "Bio maksimal 5.000 karakter.").nullable()
)

const optionalEmail = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? null : value),
  z.email().nullable()
)

const optionalPhone = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? null : value),
  z
    .string()
    .trim()
    .regex(/^\+?[0-9(][0-9\s().-]{5,19}$/, "Format nomor telepon tidak valid.")
    .nullable()
)

const optionalUrl = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? null : value),
  z
    .url()
    .refine((value) => ["http:", "https:"].includes(new URL(value).protocol), {
      message: "URL harus menggunakan HTTP atau HTTPS.",
    })
    .nullable()
)

const companyProfileSchema = z.object({
  name: z.string().trim().min(1, "Nama company wajib diisi.").max(160),
  tagline: optionalText,
  about: optionalText,
  vision: optionalText,
  mission: optionalText,
  history: optionalText,
  founder_name: optionalPersonName,
  founder_position: optionalPersonName,
  founder_bio: optionalBiography,
  address: optionalText,
  email: optionalEmail,
  phone: optionalPhone,
  whatsapp: optionalPhone,
  website: optionalUrl,
  instagram: optionalUrl,
  facebook: optionalUrl,
  linkedin: optionalUrl,
  youtube: optionalUrl,
})

const teamMemberSchema = z.object({
  name: z.string().trim().min(1, "Nama anggota wajib diisi.").max(160),
  position: optionalText,
  bio: optionalBiography,
  sort_order: z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : Number.NaN,
    z.number().int().min(0).max(10000)
  ),
})

const teamMemberIdSchema = z.uuid()

const imageTypes = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const

type UploadedImage = {
  path: string
  publicUrl: string
}

class CompanyMediaError extends Error {}

async function getOptionalImage(formData: FormData, key: string) {
  const value = formData.get(key)
  if (value === null || typeof value === "string" || value.size === 0) {
    return null
  }

  if (
    !(value instanceof File) ||
    !Object.hasOwn(imageTypes, value.type) ||
    value.size > 5 * 1024 * 1024
  ) {
    throw new CompanyMediaError(
      "Pilih gambar JPG, PNG, atau WebP maksimal 5 MB."
    )
  }

  const signature = new Uint8Array(await value.slice(0, 12).arrayBuffer())
  const isJpeg =
    value.type === "image/jpeg" &&
    signature[0] === 0xff &&
    signature[1] === 0xd8 &&
    signature[2] === 0xff
  const isPng =
    value.type === "image/png" &&
    signature[0] === 0x89 &&
    signature[1] === 0x50 &&
    signature[2] === 0x4e &&
    signature[3] === 0x47 &&
    signature[4] === 0x0d &&
    signature[5] === 0x0a &&
    signature[6] === 0x1a &&
    signature[7] === 0x0a
  const isWebp =
    value.type === "image/webp" &&
    String.fromCharCode(...signature.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...signature.slice(8, 12)) === "WEBP"

  if (!isJpeg && !isPng && !isWebp) {
    throw new CompanyMediaError(
      "Isi file bukan gambar JPG, PNG, atau WebP yang valid."
    )
  }

  return value
}

async function uploadCompanyImage(file: File): Promise<UploadedImage> {
  const supabase = await createSupabaseServerClient()
  const extension = imageTypes[file.type as keyof typeof imageTypes]
  const path = `company/${crypto.randomUUID()}.${extension}`
  const { data, error } = await supabase.storage
    .from("media")
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    })

  if (error) {
    console.error("Failed to upload company media", error)
    throw new CompanyMediaError(
      "Gambar tidak dapat diunggah. Periksa format dan coba lagi."
    )
  }

  const { data: publicUrl } = supabase.storage
    .from("media")
    .getPublicUrl(data.path)

  return { path: data.path, publicUrl: publicUrl.publicUrl }
}

async function removeCompanyImage(path: string) {
  const supabase = await createSupabaseServerClient()
  const { error } = await supabase.storage.from("media").remove([path])

  if (error) {
    console.error("Failed to remove old company media", { path, error })
    return false
  }

  return true
}

async function removeNewImageAfterFailure(image: UploadedImage | null) {
  if (!image) {
    return
  }

  const removed = await removeCompanyImage(image.path)
  if (!removed) {
    console.error("An uploaded company image may be orphaned", image.path)
  }
}

function getCompanyImagePath(publicUrl: string | null) {
  if (!publicUrl) {
    return null
  }

  const { NEXT_PUBLIC_SUPABASE_URL } = getSupabasePublicEnv()
  const expectedOrigin = new URL(NEXT_PUBLIC_SUPABASE_URL).origin
  const parsedUrl = z.url().safeParse(publicUrl)
  if (!parsedUrl.success) {
    console.error("Refusing to remove company media with an invalid URL")
    return null
  }

  const url = new URL(parsedUrl.data)
  const storagePrefix = "/storage/v1/object/public/media/"

  if (
    url.origin !== expectedOrigin ||
    !url.pathname.startsWith(storagePrefix)
  ) {
    return null
  }

  const path = url.pathname.slice(storagePrefix.length)

  if (!path.startsWith("company/") || path.includes("%")) {
    console.error("Refusing to remove a company image outside company folder")
    return null
  }

  return path
}

function refreshCompanyPages() {
  updateTag("company-profile")
  updateTag("company-team")
  revalidatePath("/")
  revalidatePath("/tentang")
  revalidatePath("/admin/profil-company")
}

export async function saveCompanyProfile(
  _previousState: CompanyActionState,
  formData: FormData
): Promise<CompanyActionState> {
  await requireStaff()

  const parsed = companyProfileSchema.safeParse({
    name: formData.get("name"),
    tagline: formData.get("tagline"),
    about: formData.get("about"),
    vision: formData.get("vision"),
    mission: formData.get("mission"),
    history: formData.get("history"),
    founder_name: formData.get("founder_name"),
    founder_position: formData.get("founder_position"),
    founder_bio: formData.get("founder_bio"),
    address: formData.get("address"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    whatsapp: formData.get("whatsapp"),
    website: formData.get("website"),
    instagram: formData.get("instagram"),
    facebook: formData.get("facebook"),
    linkedin: formData.get("linkedin"),
    youtube: formData.get("youtube"),
  })

  if (!parsed.success) {
    return {
      message:
        parsed.error.issues[0]?.message ??
        "Periksa kembali data profil company.",
    }
  }

  let newLogo: UploadedImage | null = null
  let newFounderPhoto: UploadedImage | null = null
  try {
    const logoFile = await getOptionalImage(formData, "logo")
    newLogo = logoFile ? await uploadCompanyImage(logoFile) : null
    const founderPhotoFile = await getOptionalImage(formData, "founder_photo")
    newFounderPhoto = founderPhotoFile
      ? await uploadCompanyImage(founderPhotoFile)
      : null
  } catch (error) {
    await removeNewImageAfterFailure(newLogo ?? null)
    await removeNewImageAfterFailure(newFounderPhoto ?? null)
    if (error instanceof CompanyMediaError) {
      return { message: error.message }
    }
    throw error
  }

  const supabase = await createSupabaseServerClient()
  const { data: oldProfile, error: readError } = await supabase
    .from("company_profile")
    .select("logo_url, founder_photo_url")
    .eq("id", 1)
    .single()

  if (readError) {
    console.error("Failed to read current company profile", readError)
    await removeNewImageAfterFailure(newLogo)
    await removeNewImageAfterFailure(newFounderPhoto)
    return { message: "Profil company saat ini tidak dapat dibaca." }
  }

  const { error } = await supabase.from("company_profile").upsert(
    {
      id: 1,
      name: parsed.data.name,
      tagline: parsed.data.tagline,
      about: parsed.data.about,
      vision: parsed.data.vision,
      mission: parsed.data.mission,
      history: parsed.data.history,
      founder_name: parsed.data.founder_name,
      founder_position: parsed.data.founder_position,
      founder_bio: parsed.data.founder_bio,
      address: parsed.data.address,
      email: parsed.data.email,
      phone: parsed.data.phone,
      whatsapp: parsed.data.whatsapp,
      logo_url: newLogo?.publicUrl ?? oldProfile.logo_url,
      founder_photo_url:
        newFounderPhoto?.publicUrl ?? oldProfile.founder_photo_url,
      social_links: Object.fromEntries(
        Object.entries({
          website: parsed.data.website,
          instagram: parsed.data.instagram,
          facebook: parsed.data.facebook,
          linkedin: parsed.data.linkedin,
          youtube: parsed.data.youtube,
        }).filter(([, value]) => value !== null)
      ),
    },
    { onConflict: "id" }
  )

  if (error) {
    console.error("Failed to save company profile", error)
    await removeNewImageAfterFailure(newLogo)
    await removeNewImageAfterFailure(newFounderPhoto)
    return { message: "Profil company tidak dapat disimpan. Coba lagi." }
  }

  refreshCompanyPages()

  if (newLogo) {
    const oldLogoPath = getCompanyImagePath(oldProfile.logo_url)
    if (oldLogoPath && !(await removeCompanyImage(oldLogoPath))) {
      return {
        success: true,
        message:
          "Profil tersimpan, tetapi logo lama gagal dihapus dari Storage.",
      }
    }
  }

  if (newFounderPhoto) {
    const oldFounderPhotoPath = getCompanyImagePath(
      oldProfile.founder_photo_url
    )
    if (
      oldFounderPhotoPath &&
      !(await removeCompanyImage(oldFounderPhotoPath))
    ) {
      return {
        success: true,
        message:
          "Profil tersimpan, tetapi foto founder lama gagal dihapus dari Storage.",
      }
    }
  }

  return { success: true, message: "Profil company berhasil disimpan." }
}

export async function addTeamMember(
  _previousState: CompanyActionState,
  formData: FormData
): Promise<CompanyActionState> {
  await requireStaff()
  const parsed = teamMemberSchema.safeParse({
    name: formData.get("name"),
    position: formData.get("position"),
    bio: formData.get("bio"),
    sort_order: formData.get("sort_order"),
  })

  if (!parsed.success) {
    return {
      message:
        parsed.error.issues[0]?.message ?? "Periksa kembali data anggota tim.",
    }
  }

  let photo: UploadedImage | null
  try {
    const photoFile = await getOptionalImage(formData, "photo")
    photo = photoFile ? await uploadCompanyImage(photoFile) : null
  } catch (error) {
    if (error instanceof CompanyMediaError) {
      return { message: error.message }
    }
    throw error
  }

  const supabase = await createSupabaseServerClient()
  const { error } = await supabase.from("team_members").insert({
    name: parsed.data.name,
    position: parsed.data.position,
    bio: parsed.data.bio,
    sort_order: parsed.data.sort_order,
    photo_url: photo?.publicUrl ?? null,
  })

  if (error) {
    console.error("Failed to add team member", error)
    await removeNewImageAfterFailure(photo)
    return { message: "Anggota tim tidak dapat ditambahkan." }
  }

  refreshCompanyPages()
  return { success: true, message: "Anggota tim berhasil ditambahkan." }
}

export async function updateTeamMember(
  _previousState: CompanyActionState,
  formData: FormData
): Promise<CompanyActionState> {
  await requireStaff()

  const id = teamMemberIdSchema.safeParse(formData.get("id"))
  const parsed = teamMemberSchema.safeParse({
    name: formData.get("name"),
    position: formData.get("position"),
    bio: formData.get("bio"),
    sort_order: formData.get("sort_order"),
  })

  if (!id.success || !parsed.success) {
    return {
      message: parsed.success
        ? "Anggota tim tidak valid."
        : (parsed.error.issues[0]?.message ?? "Data anggota tim tidak valid."),
    }
  }

  let photo: UploadedImage | null
  try {
    const photoFile = await getOptionalImage(formData, "photo")
    photo = photoFile ? await uploadCompanyImage(photoFile) : null
  } catch (error) {
    if (error instanceof CompanyMediaError) {
      return { message: error.message }
    }
    throw error
  }

  const supabase = await createSupabaseServerClient()
  const { data: oldMember, error: readError } = await supabase
    .from("team_members")
    .select("photo_url")
    .eq("id", id.data)
    .single()

  if (readError) {
    console.error("Failed to read current team member", readError)
    await removeNewImageAfterFailure(photo)
    return { message: "Anggota tim tidak dapat dibaca." }
  }

  const { error } = await supabase
    .from("team_members")
    .update({
      name: parsed.data.name,
      position: parsed.data.position,
      bio: parsed.data.bio,
      sort_order: parsed.data.sort_order,
      ...(photo ? { photo_url: photo.publicUrl } : {}),
    })
    .eq("id", id.data)

  if (error) {
    console.error("Failed to update team member", error)
    await removeNewImageAfterFailure(photo)
    return { message: "Perubahan anggota tim tidak dapat disimpan." }
  }

  refreshCompanyPages()

  if (photo) {
    const oldPhotoPath = getCompanyImagePath(oldMember.photo_url)
    if (oldPhotoPath && !(await removeCompanyImage(oldPhotoPath))) {
      return {
        success: true,
        message:
          "Perubahan tersimpan, tetapi foto lama gagal dihapus dari Storage.",
      }
    }
  }

  return { success: true, message: "Anggota tim berhasil diperbarui." }
}

export async function deleteTeamMember(
  _previousState: CompanyActionState,
  formData: FormData
): Promise<CompanyActionState> {
  await requireStaff()
  const id = teamMemberIdSchema.safeParse(formData.get("id"))

  if (!id.success) {
    return { message: "Anggota tim tidak valid." }
  }

  const supabase = await createSupabaseServerClient()
  const { data: member, error: readError } = await supabase
    .from("team_members")
    .select("photo_url")
    .eq("id", id.data)
    .single()

  if (readError) {
    console.error("Failed to load team member before deletion", readError)
    return { message: "Anggota tim tidak dapat dibaca." }
  }

  const { error } = await supabase
    .from("team_members")
    .delete()
    .eq("id", id.data)

  if (error) {
    console.error("Failed to delete team member", error)
    return { message: "Anggota tim tidak dapat dihapus." }
  }

  refreshCompanyPages()

  const photoPath = getCompanyImagePath(member.photo_url)
  if (photoPath && !(await removeCompanyImage(photoPath))) {
    return {
      success: true,
      message: "Anggota dihapus, tetapi fotonya gagal dihapus dari Storage.",
    }
  }

  return { success: true, message: "Anggota tim berhasil dihapus." }
}
