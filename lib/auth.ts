import "server-only"

import { cache } from "react"
import { redirect } from "next/navigation"
import { z } from "zod"

import { createSupabaseServerClient } from "@/lib/supabase/server"

export type StaffRole = "editor" | "super_admin"

export type StaffProfile = {
  id: string
  full_name: string
  role: StaffRole
  is_active: boolean
}

const staffProfileSchema = z.object({
  id: z.uuid(),
  full_name: z.string(),
  role: z.enum(["editor", "super_admin"]),
  is_active: z.boolean(),
})

export const getActiveStaff = cache(async () => {
  const supabase = await createSupabaseServerClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    return null
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError) {
    console.error("Failed to verify admin session", userError)
    throw new Error("Unable to verify the admin session.")
  }

  if (!user) {
    return null
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, role, is_active")
    .eq("id", user.id)
    .maybeSingle()

  if (profileError) {
    console.error("Failed to load admin profile", profileError)
    throw new Error("Unable to load the admin profile.")
  }

  if (!profile || !profile.is_active) {
    return null
  }

  const parsedProfile = staffProfileSchema.safeParse(profile)
  if (!parsedProfile.success) {
    console.error("Admin profile has invalid data", parsedProfile.error)
    throw new Error("Unable to validate the admin profile.")
  }

  return parsedProfile.data
})

export async function requireStaff(requiredRole: StaffRole = "editor") {
  const profile = await getActiveStaff()

  if (!profile) {
    redirect("/staffcthi/login")
  }

  if (requiredRole === "super_admin" && profile.role !== "super_admin") {
    redirect("/staffcthi/forbidden")
  }

  return profile
}
