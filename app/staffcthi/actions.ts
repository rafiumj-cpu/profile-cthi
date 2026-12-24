"use server"

import { z } from "zod"
import { redirect } from "next/navigation"

import { getActiveStaff } from "@/lib/auth"
import { getRequestSiteUrl } from "@/lib/site-server"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export type AuthActionState = {
  message?: string
  success?: boolean
}

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
})

const emailSchema = z.object({
  email: z.email(),
})

const passwordSchema = z
  .object({
    password: z.string().min(12, "Kata sandi harus minimal 12 karakter."),
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Konfirmasi kata sandi tidak sama.",
    path: ["confirmPassword"],
  })

export async function login(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  })

  if (!parsed.success) {
    return { message: "Masukkan email dan kata sandi yang valid." }
  }

  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data)

  if (error || !data.user) {
    return { message: "Email atau kata sandi tidak valid." }
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_active")
    .eq("id", data.user.id)
    .maybeSingle()

  if (profileError) {
    console.error("Failed to verify profile after login", profileError)
    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) {
      console.error(
        "Failed to clear session after profile lookup error",
        signOutError
      )
      throw new Error("Unable to clear the unverified admin session.")
    }
    return { message: "Tidak dapat memverifikasi akses akun. Coba lagi." }
  }

  if (!profile || !profile.is_active) {
    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) {
      console.error("Failed to clear inactive account session", signOutError)
      throw new Error("Unable to clear the inactive account session.")
    }
    return { message: "Akun ini tidak aktif atau belum memiliki akses admin." }
  }

  redirect("/staffcthi")
}

export async function requestPasswordReset(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = emailSchema.safeParse({ email: formData.get("email") })

  if (!parsed.success) {
    return { message: "Masukkan alamat email yang valid." }
  }

  const siteUrl = await getRequestSiteUrl()
  if (!siteUrl) {
    console.error(
      "Application site URL is missing or invalid for password reset"
    )
    return { message: "Layanan reset kata sandi belum dikonfigurasi." }
  }

  const supabase = await createSupabaseServerClient()
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: new URL("/staffcthi/auth/callback", siteUrl).toString(),
    }
  )

  if (error) {
    console.error("Failed to send password reset email", error)
    return { message: "Email reset tidak dapat dikirim. Coba lagi nanti." }
  }

  return {
    success: true,
    message:
      "Jika email terdaftar, tautan reset akan dikirim dan dapat digunakan satu kali sebelum kedaluwarsa.",
  }
}

export async function updatePassword(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = passwordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  })

  if (!parsed.success) {
    return {
      message: parsed.error.issues[0]?.message ?? "Kata sandi tidak valid.",
    }
  }

  const staff = await getActiveStaff()
  if (!staff) {
    redirect("/staffcthi/login")
  }

  const supabase = await createSupabaseServerClient()
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  })

  if (error) {
    console.error("Failed to update password", error)
    return {
      message: "Kata sandi tidak dapat diperbarui. Minta tautan reset baru.",
    }
  }

  redirect("/staffcthi")
}

export async function logout() {
  const supabase = await createSupabaseServerClient()
  const { error } = await supabase.auth.signOut()

  if (error) {
    console.error("Failed to sign out admin", error)
    throw new Error("Unable to sign out.")
  }

  redirect("/staffcthi/login")
}
