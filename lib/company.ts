import "server-only"

import { z } from "zod"

import { MAX_COMPANY_ABOUT_GALLERY_IMAGES } from "@/lib/company-gallery"
import { fetchPublicTable } from "@/lib/supabase/public-rest"

const nullableString = z.string().nullable()
const socialLinksSchema = z.record(
  z.string(),
  z
    .url()
    .refine((value) => ["http:", "https:"].includes(new URL(value).protocol))
)
const companyAboutGallerySchema = z
  .array(
    z
      .url()
      .refine((value) => ["http:", "https:"].includes(new URL(value).protocol))
  )
  .max(MAX_COMPANY_ABOUT_GALLERY_IMAGES)

const companyProfileSchema = z.object({
  id: z.number(),
  name: nullableString,
  tagline: nullableString,
  about: nullableString,
  vision: nullableString,
  mission: nullableString,
  history: nullableString,
  logo_url: nullableString,
  founder_name: nullableString,
  founder_position: nullableString,
  founder_bio: nullableString,
  founder_photo_url: nullableString,
  founder_whatsapp: nullableString.default(null),
  about_gallery: companyAboutGallerySchema,
  address: nullableString,
  email: nullableString,
  phone: nullableString,
  whatsapp: nullableString,
  social_links: socialLinksSchema,
  updated_at: z.string(),
})

const teamMemberSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  position: nullableString,
  bio: nullableString,
  photo_url: nullableString,
  sort_order: z.number(),
})

export type CompanyProfile = z.infer<typeof companyProfileSchema>
export type TeamMember = z.infer<typeof teamMemberSchema>

const COMPANY_PROFILE_BASE_SELECT =
  "select=id,name,tagline,about,vision,mission,history,logo_url,founder_name,founder_position,founder_bio,founder_photo_url,about_gallery,address,email,phone,whatsapp,social_links,updated_at&id=eq.1&limit=1"
const COMPANY_PROFILE_EXTENDED_SELECT =
  "select=id,name,tagline,about,vision,mission,history,logo_url,founder_name,founder_position,founder_bio,founder_photo_url,founder_whatsapp,about_gallery,address,email,phone,whatsapp,social_links,updated_at&id=eq.1&limit=1"
const MISSING_FOUNDER_WHATSAPP_ERROR = "MISSING_COMPANY_FOUNDER_WHATSAPP"

export async function getCompanyProfile() {
  let rows: CompanyProfile[]
  try {
    const result = await fetchPublicTable(
      "company_profile",
      COMPANY_PROFILE_EXTENDED_SELECT,
      companyProfileSchema,
      "company-profile",
      {
        onError: (status, body) => {
          if (
            status === 400 &&
            (body.includes('"42703"') || body.includes('"PGRST204"')) &&
            body.includes("founder_whatsapp")
          ) {
            throw new Error(MISSING_FOUNDER_WHATSAPP_ERROR)
          }
        },
      }
    )
    rows = result.data
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === MISSING_FOUNDER_WHATSAPP_ERROR
    ) {
      const fallback = await fetchPublicTable(
        "company_profile",
        COMPANY_PROFILE_BASE_SELECT,
        companyProfileSchema,
        "company-profile"
      )
      rows = fallback.data
    } else {
      throw error
    }
  }

  if (!rows[0]) {
    throw new Error("Company profile has not been initialized.")
  }

  return rows[0]
}

export async function getTeamMembers() {
  const { data } = await fetchPublicTable(
    "team_members",
    "select=id,name,position,bio,photo_url,sort_order&order=sort_order.asc,name.asc",
    teamMemberSchema,
    "company-team"
  )

  return data
}
