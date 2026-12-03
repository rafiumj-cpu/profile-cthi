"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { requireStaff } from "@/lib/auth"
import { createSupabaseAdminClient } from "@/lib/supabase/admin"

export type UserActionState = {
  message?: string
  success?: boolean
}

const inviteSchema = z.object({
  fullName: z.string().trim().min(2),
  email: z.email(),
  role: z.enum(["editor", "super_admin"]),
})

const roleSchema = z.object({
  userId: z.uuid(),
  role: z.enum(["editor", "super_admin"]),
})

const userIdSchema = z.object({
  userId: z.uuid(),
  isActive: z.enum(["true", "false"]),
})

async function hasOtherActiveSuperAdmin(
  userId: string,
  supabase: ReturnType<typeof createSupabaseAdminClient>
) {
  const { count, error } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "super_admin")
    .eq("is_active", true)
    .neq("id", userId)

  if (error) {
    console.error("Failed to check active super admins", error)
    throw new Error("Unable to verify super admin availability.")
  }

  return (count ?? 0) > 0
}

export async function inviteUser(
  _previousState: UserActionState,
  formData: FormData
): Promise<UserActionState> {
  await requireStaff("super_admin")

  const parsed = inviteSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    role: formData.get("role"),
  })

  if (!parsed.success) {
    return { message: "Periksa kembali nama, email, dan role pengguna." }
  }

  const siteUrl = z.string().url().safeParse(process.env.NEXT_PUBLIC_SITE_URL)
  if (!siteUrl.success) {
    console.error("NEXT_PUBLIC_SITE_URL is missing or invalid")
    return { message: "URL aplikasi belum dikonfigurasi untuk undangan." }
  }

  const supabase = createSupabaseAdminClient()
  const { data, error } = await supabase.auth.admin.inviteUserByEmail(
    parsed.data.email,
    {
      data: { full_name: parsed.data.fullName },
      redirectTo: new URL("/staffcthi/auth/callback", siteUrl.data).toString(),
    }
  )

  if (error || !data.user) {
    if (error) {
      console.error("Failed to invite admin user", error)
    }
    return {
      message: "Undangan tidak dapat dikirim. Periksa email dan coba lagi.",
    }
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      role: parsed.data.role,
      is_active: true,
    })
    .eq("id", data.user.id)

  if (profileError) {
    console.error("User invited but profile role update failed", profileError)
    return {
      message:
        "Undangan terkirim, tetapi role belum tersimpan. Periksa pengguna ini sebelum akses diberikan.",
    }
  }

  revalidatePath("/staffcthi/pengguna")
  return { success: true, message: "Undangan berhasil dikirim." }
}

export async function changeUserRole(
  _previousState: UserActionState,
  formData: FormData
): Promise<UserActionState> {
  const actor = await requireStaff("super_admin")
  const parsed = roleSchema.safeParse({
    userId: formData.get("userId"),
    role: formData.get("role"),
  })

  if (!parsed.success) {
    return { message: "Data perubahan role tidak valid." }
  }

  if (parsed.data.userId === actor.id && parsed.data.role !== "super_admin") {
    return {
      message: "Role akun yang sedang digunakan tidak dapat diturunkan.",
    }
  }

  const supabase = createSupabaseAdminClient()
  const { data: target, error: targetError } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", parsed.data.userId)
    .maybeSingle()

  if (targetError) {
    console.error("Failed to load target admin profile", targetError)
    return { message: "Data pengguna tidak dapat diperiksa." }
  }

  if (!target) {
    return { message: "Pengguna tidak ditemukan." }
  }

  if (
    target.role === "super_admin" &&
    target.is_active &&
    parsed.data.role !== "super_admin" &&
    !(await hasOtherActiveSuperAdmin(parsed.data.userId, supabase))
  ) {
    return { message: "Sistem harus memiliki minimal satu super admin aktif." }
  }

  const { error } = await supabase
    .from("profiles")
    .update({ role: parsed.data.role })
    .eq("id", parsed.data.userId)

  if (error) {
    console.error("Failed to change admin role", error)
    return { message: "Role pengguna tidak dapat diperbarui." }
  }

  revalidatePath("/staffcthi/pengguna")
  return { success: true, message: "Role berhasil diperbarui." }
}

export async function setUserActive(
  _previousState: UserActionState,
  formData: FormData
): Promise<UserActionState> {
  const actor = await requireStaff("super_admin")
  const parsed = userIdSchema.safeParse({
    userId: formData.get("userId"),
    isActive: formData.get("isActive"),
  })

  if (!parsed.success) {
    return { message: "Pengguna tidak valid." }
  }

  if (parsed.data.userId === actor.id) {
    return { message: "Akun yang sedang digunakan tidak dapat dinonaktifkan." }
  }

  const supabase = createSupabaseAdminClient()
  const { data: target, error: targetError } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", parsed.data.userId)
    .maybeSingle()

  if (targetError) {
    console.error("Failed to load target admin profile", targetError)
    return { message: "Data pengguna tidak dapat diperiksa." }
  }

  if (!target) {
    return { message: "Pengguna tidak ditemukan." }
  }

  const nextIsActive = parsed.data.isActive === "true"
  if (
    target.is_active &&
    !nextIsActive &&
    target.role === "super_admin" &&
    !(await hasOtherActiveSuperAdmin(parsed.data.userId, supabase))
  ) {
    return { message: "Sistem harus memiliki minimal satu super admin aktif." }
  }

  const { error } = await supabase
    .from("profiles")
    .update({ is_active: nextIsActive })
    .eq("id", parsed.data.userId)

  if (error) {
    console.error("Failed to update admin active status", error)
    return { message: "Status pengguna tidak dapat diperbarui." }
  }

  revalidatePath("/staffcthi/pengguna")
  return {
    success: true,
    message: nextIsActive ? "Akun berhasil diaktifkan." : "Akun dinonaktifkan.",
  }
}
