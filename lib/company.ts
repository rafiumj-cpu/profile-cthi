import "server-only"

import { z } from "zod"

import { getSupabasePublicEnv } from "@/lib/env"

const nullableString = z.string().nullable()
const socialLinksSchema = z.record(
  z.string(),
  z
    .url()
    .refine((value) => ["http:", "https:"].includes(new URL(value).protocol))
)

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

async function fetchPublicTable<Row>(
  table: string,
  query: string,
  tag: string,
  schema: z.ZodType<Row>
): Promise<Row[]> {
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } =
    getSupabasePublicEnv()
  const url = new URL(`/rest/v1/${table}`, NEXT_PUBLIC_SUPABASE_URL)
  url.search = query

  const response = await fetch(url, {
    headers: {
      apikey: NEXT_PUBLIC_SUPABASE_ANON_KEY,
      Authorization: `Bearer ${NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
    },
    next: { revalidate: 60, tags: [tag] },
  })

  if (!response.ok) {
    const responseBody = await response.text()
    console.error(`Public ${table} request failed`, responseBody)
    throw new Error(`Unable to load public ${table} data.`)
  }

  const data: unknown = await response.json()
  const parsed = z.array(schema).safeParse(data)
  if (!parsed.success) {
    console.error(`Public ${table} response has an invalid shape`, parsed.error)
    throw new Error(`Unable to validate public ${table} data.`)
  }

  return parsed.data
}

export async function getCompanyProfile() {
  const rows = await fetchPublicTable(
    "company_profile",
    "select=id,name,tagline,about,vision,mission,history,logo_url,founder_name,founder_position,founder_bio,founder_photo_url,address,email,phone,whatsapp,social_links,updated_at&id=eq.1&limit=1",
    "company-profile",
    companyProfileSchema
  )

  if (!rows[0]) {
    throw new Error("Company profile has not been initialized.")
  }

  return rows[0]
}

export async function getTeamMembers() {
  return fetchPublicTable(
    "team_members",
    "select=id,name,position,bio,photo_url,sort_order&order=sort_order.asc,name.asc",
    "company-team",
    teamMemberSchema
  )
}
