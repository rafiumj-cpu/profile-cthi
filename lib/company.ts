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

export async function getCompanyProfile() {
  const { data: rows } = await fetchPublicTable(
    "company_profile",
    "select=id,name,tagline,about,vision,mission,history,logo_url,founder_name,founder_position,founder_bio,founder_photo_url,about_gallery,address,email,phone,whatsapp,social_links,updated_at&id=eq.1&limit=1",
    companyProfileSchema,
    "company-profile"
  )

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
