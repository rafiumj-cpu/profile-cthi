import "server-only"

import { requireStaff } from "@/lib/auth"
import type { CompanyProfile, TeamMember } from "@/lib/company"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export async function getAdminCompanyProfileWithSchemaStatus(): Promise<{
  profile: CompanyProfile
  hasFounderWhatsappColumn: boolean
}> {
  await requireStaff("super_admin")
  const supabase = await createSupabaseServerClient()
  const { data: profile, error } = await supabase
    .from("company_profile")
    .select("*")
    .eq("id", 1)
    .single()

  if (error || !profile) {
    console.error("Failed to load company profile in admin", error)
    throw new Error("Profil company tidak dapat dimuat.")
  }

  const hasFounderWhatsappColumn = Object.prototype.hasOwnProperty.call(
    profile,
    "founder_whatsapp"
  )

  return {
    profile: {
      ...(profile as CompanyProfile),
      founder_whatsapp:
        (profile as Partial<CompanyProfile>).founder_whatsapp ?? null,
    },
    hasFounderWhatsappColumn,
  }
}

export async function getAdminCompanyProfile(): Promise<CompanyProfile> {
  const { profile } = await getAdminCompanyProfileWithSchemaStatus()
  return profile
}

export async function getAdminTeamMembers(): Promise<TeamMember[]> {
  await requireStaff("super_admin")
  const supabase = await createSupabaseServerClient()
  const { data: members, error } = await supabase
    .from("team_members")
    .select("id, name, position, bio, photo_url, sort_order")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true })

  if (error || !members) {
    console.error("Failed to load team members in admin", error)
    throw new Error("Data anggota tim tidak dapat dimuat.")
  }

  return members as TeamMember[]
}
