"use server"

import { revalidatePath, updateTag } from "next/cache"
import { z } from "zod"

import { requireStaff } from "@/lib/auth"
import {
  extractMediaStoragePath,
  getImageExtension,
  MediaValidationError,
  validateImageFile,
} from "@/lib/media"
import { MAX_COMPANY_ABOUT_GALLERY_IMAGES } from "@/lib/company-gallery"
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

const identitySchema = z.object({
  name: z.string().trim().min(1, "Nama company wajib diisi.").max(160),
  tagline: optionalText,
  about: optionalText,
})

const profileSectionSchema = z.object({
  vision: optionalText,
  mission: optionalText,
  history: optionalText,
})

const optionalFounderWhatsapp = z.preprocess(
  (value) => {
    if (typeof value !== "string") return null
    const trimmed = value.trim()
    return trimmed === "" ? null : trimmed
  },
  z
    .string()
    .trim()
    .regex(
      /^\+?[0-9(][0-9\s().-]{5,24}$/,
      "Format WhatsApp Founder tidak valid. Gunakan angka seperti 081234567890 atau +6281234567890."
    )
    .nullable()
)

const founderSchema = z.object({
  founder_name: optionalPersonName,
  founder_position: optionalPersonName,
  founder_bio: optionalBiography,
  founder_whatsapp: optionalFounderWhatsapp,
})

const contactSchema = z.object({
  address: optionalText,
  email: optionalEmail,
  phone: optionalPhone,
  whatsapp: optionalPhone,
  website: optionalUrl,
  instagram: optionalUrl,
  facebook: optionalUrl,
  linkedin: optionalUrl,
  youtube: optionalUrl,
  tiktok: optionalUrl,
  komunitas: optionalUrl,
})

const companyAboutGallerySchema = z
  .array(
    z
      .url()
      .refine((value) => ["http:", "https:"].includes(new URL(value).protocol))
  )
  .max(MAX_COMPANY_ABOUT_GALLERY_IMAGES)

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

type UploadedImage = {
  path: string
  publicUrl: string
}

export type CompanyGalleryActionResult = {
  error?: string
  gallery?: string[]
  message?: string
}

class CompanyMediaError extends Error {}

async function getOptionalImage(formData: FormData, key: string) {
  try {
    return await validateImageFile(formData.get(key))
  } catch (error) {
    if (error instanceof MediaValidationError) {
      throw new CompanyMediaError(error.message)
    }
    throw error
  }
}

async function uploadCompanyImage(file: File): Promise<UploadedImage> {
  const supabase = await createSupabaseServerClient()
  const extension = getImageExtension(file)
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
  return extractMediaStoragePath(publicUrl, "company")
}

async function readCompanyAboutGallery(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>
) {
  const { data, error } = await supabase
    .from("company_profile")
    .select("about_gallery")
    .eq("id", 1)
    .single()

  if (error || !data) {
    console.error("Failed to read company about gallery", error)
    return null
  }

  const parsed = companyAboutGallerySchema.safeParse(data.about_gallery)
  if (!parsed.success) {
    console.error("Company about gallery has an invalid shape", parsed.error)
    return null
  }

  return parsed.data
}

async function saveCompanyAboutGallery(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  gallery: string[]
) {
  const { data, error } = await supabase
    .from("company_profile")
    .update({ about_gallery: gallery })
    .eq("id", 1)
    .select("about_gallery")
    .single()

  if (error || !data) {
    console.error("Failed to save company about gallery", error)
    return false
  }

  const parsed = companyAboutGallerySchema.safeParse(data.about_gallery)
  if (
    !parsed.success ||
    JSON.stringify(parsed.data) !== JSON.stringify(gallery)
  ) {
    console.error("Saved company about gallery does not match submitted values")
    return false
  }

  return true
}

function refreshCompanyPages() {
  updateTag("company-profile")
  updateTag("company-team")
  revalidatePath("/")
  revalidatePath("/tentang")
  revalidatePath("/kontak")
  revalidatePath("/produk")
  revalidatePath("/kegiatan")
  revalidatePath("/artikel")
  revalidatePath("/staffcthi/login")
  revalidatePath("/staffcthi/profil-company", "layout")
}

export async function saveCompanyIdentity(
  _previousState: CompanyActionState,
  formData: FormData
): Promise<CompanyActionState> {
  await requireStaff("super_admin")

  const parsed = identitySchema.safeParse({
    name: formData.get("name"),
    tagline: formData.get("tagline"),
    about: formData.get("about"),
  })

  if (!parsed.success) {
    return {
      message:
        parsed.error.issues[0]?.message ??
        "Periksa kembali data identitas perusahaan.",
    }
  }

  let newLogo: UploadedImage | null = null
  try {
    const logoFile = await getOptionalImage(formData, "logo")
    newLogo = logoFile ? await uploadCompanyImage(logoFile) : null
  } catch (error) {
    await removeNewImageAfterFailure(newLogo)
    if (error instanceof CompanyMediaError) {
      return { message: error.message }
    }
    throw error
  }

  const supabase = await createSupabaseServerClient()
  const { data: oldProfile, error: readError } = await supabase
    .from("company_profile")
    .select("logo_url")
    .eq("id", 1)
    .single()

  if (readError) {
    console.error("Failed to read current company profile", readError)
    await removeNewImageAfterFailure(newLogo)
    return { message: "Data identitas saat ini tidak dapat dibaca." }
  }

  const { error } = await supabase
    .from("company_profile")
    .update({
      name: parsed.data.name,
      tagline: parsed.data.tagline,
      about: parsed.data.about,
      logo_url: newLogo?.publicUrl ?? oldProfile.logo_url,
    })
    .eq("id", 1)

  if (error) {
    console.error("Failed to save company identity", error)
    await removeNewImageAfterFailure(newLogo)
    return { message: "Identitas perusahaan tidak dapat disimpan. Coba lagi." }
  }

  refreshCompanyPages()

  if (newLogo) {
    const oldLogoPath = getCompanyImagePath(oldProfile.logo_url)
    if (oldLogoPath && !(await removeCompanyImage(oldLogoPath))) {
      return {
        success: true,
        message:
          "Identitas tersimpan, tetapi logo lama gagal dihapus dari Storage.",
      }
    }
  }

  return { success: true, message: "Identitas perusahaan berhasil disimpan." }
}

export async function saveCompanyProfileSection(
  _previousState: CompanyActionState,
  formData: FormData
): Promise<CompanyActionState> {
  await requireStaff("super_admin")

  const parsed = profileSectionSchema.safeParse({
    vision: formData.get("vision"),
    mission: formData.get("mission"),
    history: formData.get("history"),
  })

  if (!parsed.success) {
    return {
      message:
        parsed.error.issues[0]?.message ?? "Periksa kembali data profil.",
    }
  }

  const supabase = await createSupabaseServerClient()
  const { error } = await supabase
    .from("company_profile")
    .update({
      vision: parsed.data.vision,
      mission: parsed.data.mission,
      history: parsed.data.history,
    })
    .eq("id", 1)

  if (error) {
    console.error("Failed to save company vision/mission/history", error)
    return { message: "Data profil tidak dapat disimpan. Coba lagi." }
  }

  refreshCompanyPages()
  return {
    success: true,
    message: "Visi, misi, dan sejarah berhasil disimpan.",
  }
}

export async function saveCompanyFounder(
  _previousState: CompanyActionState,
  formData: FormData
): Promise<CompanyActionState> {
  await requireStaff("super_admin")

  const parsed = founderSchema.safeParse({
    founder_name: formData.get("founder_name"),
    founder_position: formData.get("founder_position"),
    founder_bio: formData.get("founder_bio"),
    founder_whatsapp: formData.get("founder_whatsapp"),
  })

  if (!parsed.success) {
    return {
      message:
        parsed.error.issues[0]?.message ??
        "Periksa kembali data profil founder.",
    }
  }

  let newFounderPhoto: UploadedImage | null = null
  try {
    const founderPhotoFile = await getOptionalImage(formData, "founder_photo")
    newFounderPhoto = founderPhotoFile
      ? await uploadCompanyImage(founderPhotoFile)
      : null
  } catch (error) {
    await removeNewImageAfterFailure(newFounderPhoto)
    if (error instanceof CompanyMediaError) {
      return { message: error.message }
    }
    throw error
  }

  const supabase = await createSupabaseServerClient()
  const { data: oldProfile, error: readError } = await supabase
    .from("company_profile")
    .select("founder_photo_url")
    .eq("id", 1)
    .single()

  if (readError) {
    console.error("Failed to read current founder photo", readError)
    await removeNewImageAfterFailure(newFounderPhoto)
    return { message: "Data founder saat ini tidak dapat dibaca." }
  }

  const baseFounderUpdate = {
    founder_name: parsed.data.founder_name,
    founder_position: parsed.data.founder_position,
    founder_bio: parsed.data.founder_bio,
    founder_photo_url:
      newFounderPhoto?.publicUrl ?? oldProfile.founder_photo_url,
  }

  let missingFounderWhatsappColumn = false
  let savedFounderWhatsapp: string | null = null
  const primaryUpdate = await supabase
    .from("company_profile")
    .update({
      ...baseFounderUpdate,
      founder_whatsapp: parsed.data.founder_whatsapp,
    })
    .eq("id", 1)
    .select("founder_whatsapp")
    .single()

  let error = primaryUpdate.error

  if (
    error &&
    (error.code === "42703" || error.code === "PGRST204") &&
    (error.message?.toLowerCase().includes("founder_whatsapp") ?? false)
  ) {
    missingFounderWhatsappColumn = true
    if (parsed.data.founder_whatsapp !== null) {
      await removeNewImageAfterFailure(newFounderPhoto)
      return {
        message:
          "Kolom WhatsApp Founder belum tersedia di database. Jalankan migrasi 20261221132500_add_founder_whatsapp.sql di Supabase terlebih dahulu.",
      }
    }
    const fallbackResult = await supabase
      .from("company_profile")
      .update(baseFounderUpdate)
      .eq("id", 1)
    error = fallbackResult.error
  } else if (!error && primaryUpdate.data) {
    savedFounderWhatsapp =
      typeof primaryUpdate.data.founder_whatsapp === "string"
        ? primaryUpdate.data.founder_whatsapp
        : null
    if (savedFounderWhatsapp !== parsed.data.founder_whatsapp) {
      console.error("Saved founder_whatsapp does not match submitted value", {
        expected: parsed.data.founder_whatsapp,
        actual: savedFounderWhatsapp,
      })
      return {
        message:
          "Penyimpanan WhatsApp Founder belum terkonfirmasi di database. Muat ulang halaman lalu coba kembali.",
      }
    }
  }

  if (error) {
    console.error("Failed to save founder profile", error)
    await removeNewImageAfterFailure(newFounderPhoto)
    return { message: "Profil founder tidak dapat disimpan. Coba lagi." }
  }

  refreshCompanyPages()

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
          "Profil founder tersimpan, tetapi foto lama gagal dihapus dari Storage.",
      }
    }
  }

  if (missingFounderWhatsappColumn) {
    return {
      success: true,
      message:
        "Profil founder berhasil disimpan. Untuk menyimpan nomor WhatsApp Founder, jalankan migrasi database terbaru terlebih dahulu.",
    }
  }

  return {
    success: true,
    message: savedFounderWhatsapp
      ? `Profil founder & WhatsApp Founder (${savedFounderWhatsapp}) berhasil disimpan.`
      : "Profil founder berhasil disimpan. WhatsApp Founder saat ini kosong.",
  }
}

export async function saveCompanyContact(
  _previousState: CompanyActionState,
  formData: FormData
): Promise<CompanyActionState> {
  await requireStaff("super_admin")

  const parsed = contactSchema.safeParse({
    address: formData.get("address"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    whatsapp: formData.get("whatsapp"),
    website: formData.get("website"),
    instagram: formData.get("instagram"),
    facebook: formData.get("facebook"),
    linkedin: formData.get("linkedin"),
    youtube: formData.get("youtube"),
    tiktok: formData.get("tiktok"),
    komunitas: formData.get("komunitas"),
  })

  if (!parsed.success) {
    return {
      message:
        parsed.error.issues[0]?.message ??
        "Periksa kembali data kontak dan media sosial.",
    }
  }

  const socialLinks = Object.fromEntries(
    Object.entries({
      website: parsed.data.website,
      instagram: parsed.data.instagram,
      facebook: parsed.data.facebook,
      linkedin: parsed.data.linkedin,
      youtube: parsed.data.youtube,
      tiktok: parsed.data.tiktok,
      komunitas: parsed.data.komunitas,
    }).filter(([, value]) => value !== null)
  )

  const supabase = await createSupabaseServerClient()
  const { data: savedProfile, error } = await supabase
    .from("company_profile")
    .update({
      address: parsed.data.address,
      email: parsed.data.email,
      phone: parsed.data.phone,
      whatsapp: parsed.data.whatsapp,
      social_links: socialLinks,
    })
    .eq("id", 1)
    .select("social_links")
    .single()

  if (error) {
    console.error("Failed to save company contact", error)
    return { message: "Informasi kontak tidak dapat disimpan. Coba lagi." }
  }

  const savedSocialLinks = z
    .record(z.string(), z.string())
    .safeParse(savedProfile.social_links)
  if (
    !savedSocialLinks.success ||
    Object.keys(savedSocialLinks.data).length !==
      Object.keys(socialLinks).length ||
    Object.entries(socialLinks).some(
      ([key, value]) => savedSocialLinks.data[key] !== value
    )
  ) {
    console.error("Saved company social links do not match submitted values")
    return {
      message:
        "Penyimpanan media sosial belum terkonfirmasi. Muat ulang halaman dan coba lagi.",
    }
  }

  refreshCompanyPages()
  return {
    success: true,
    message: "Informasi kontak dan media sosial berhasil disimpan.",
  }
}

export async function uploadCompanyAboutPhoto(
  formData: FormData
): Promise<CompanyGalleryActionResult> {
  await requireStaff("super_admin")

  let file: File | null
  try {
    file = await getOptionalImage(formData, "photo")
  } catch (error) {
    if (error instanceof CompanyMediaError) {
      return { error: error.message }
    }
    throw error
  }

  if (!file) {
    return { error: "Pilih foto terlebih dahulu." }
  }

  const supabase = await createSupabaseServerClient()
  const currentGallery = await readCompanyAboutGallery(supabase)
  if (!currentGallery) {
    return { error: "Galeri tidak dapat dimuat. Muat ulang halaman." }
  }
  if (currentGallery.length >= MAX_COMPANY_ABOUT_GALLERY_IMAGES) {
    return {
      error: `Galeri sudah mencapai batas ${MAX_COMPANY_ABOUT_GALLERY_IMAGES} foto.`,
    }
  }

  const path = `company/about-gallery/${crypto.randomUUID()}.${getImageExtension(file)}`
  const { data: uploaded, error: uploadError } = await supabase.storage
    .from("media")
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    })

  if (uploadError) {
    console.error("Failed to upload company about photo", uploadError)
    return { error: "Foto tidak dapat diunggah. Periksa format dan coba lagi." }
  }

  const { data: publicUrl } = supabase.storage
    .from("media")
    .getPublicUrl(uploaded.path)
  const nextGallery = [...currentGallery, publicUrl.publicUrl]

  if (!(await saveCompanyAboutGallery(supabase, nextGallery))) {
    await removeNewImageAfterFailure({
      path: uploaded.path,
      publicUrl: publicUrl.publicUrl,
    })
    return { error: "Foto diunggah, tetapi galeri gagal disimpan." }
  }

  refreshCompanyPages()
  return { gallery: nextGallery }
}

export async function removeCompanyAboutPhoto(
  formData: FormData
): Promise<CompanyGalleryActionResult> {
  await requireStaff("super_admin")

  const url = formData.get("url")
  if (typeof url !== "string") {
    return { error: "Foto yang dipilih tidak valid." }
  }

  const supabase = await createSupabaseServerClient()
  const currentGallery = await readCompanyAboutGallery(supabase)
  if (!currentGallery) {
    return { error: "Galeri tidak dapat dimuat. Muat ulang halaman." }
  }
  if (!currentGallery.includes(url)) {
    return { error: "Foto tidak ditemukan di galeri." }
  }

  const nextGallery = currentGallery.filter((photoUrl) => photoUrl !== url)
  if (!(await saveCompanyAboutGallery(supabase, nextGallery))) {
    return { error: "Foto tidak dapat dihapus dari galeri. Coba lagi." }
  }

  refreshCompanyPages()
  const imagePath = getCompanyImagePath(url)
  if (
    !imagePath ||
    !/^company\/about-gallery\/[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(imagePath)
  ) {
    console.error("Refusing to remove an invalid company about photo path")
    return {
      gallery: nextGallery,
      message:
        "Foto dihapus dari galeri, tetapi file penyimpanannya perlu dicek.",
    }
  }

  if (!(await removeCompanyImage(imagePath))) {
    return {
      gallery: nextGallery,
      message:
        "Foto dihapus dari galeri, tetapi file penyimpanannya belum terhapus.",
    }
  }

  return { gallery: nextGallery }
}

export async function reorderCompanyAboutPhotos(
  formData: FormData
): Promise<CompanyGalleryActionResult> {
  await requireStaff("super_admin")

  const galleryValue = formData.get("gallery")
  if (typeof galleryValue !== "string") {
    return { error: "Urutan foto tidak valid." }
  }

  let galleryInput: unknown
  try {
    galleryInput = JSON.parse(galleryValue)
  } catch {
    return { error: "Urutan foto tidak valid." }
  }

  const parsedInput = z
    .array(z.url())
    .max(MAX_COMPANY_ABOUT_GALLERY_IMAGES)
    .safeParse(galleryInput)
  if (!parsedInput.success) {
    return { error: "Urutan foto tidak valid." }
  }

  const supabase = await createSupabaseServerClient()
  const currentGallery = await readCompanyAboutGallery(supabase)
  if (!currentGallery) {
    return { error: "Galeri tidak dapat dimuat. Muat ulang halaman." }
  }

  const requestedSet = new Set(parsedInput.data)
  if (
    requestedSet.size !== currentGallery.length ||
    currentGallery.some((url) => !requestedSet.has(url))
  ) {
    return { error: "Daftar foto berubah. Muat ulang halaman dan coba lagi." }
  }

  if (!(await saveCompanyAboutGallery(supabase, parsedInput.data))) {
    return { error: "Urutan foto tidak dapat disimpan. Coba lagi." }
  }

  refreshCompanyPages()
  return { gallery: parsedInput.data }
}

export async function addTeamMember(
  _previousState: CompanyActionState,
  formData: FormData
): Promise<CompanyActionState> {
  await requireStaff("super_admin")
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
  await requireStaff("super_admin")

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
  await requireStaff("super_admin")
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
