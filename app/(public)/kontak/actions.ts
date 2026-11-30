"use server"

import { z } from "zod"

import { createSupabaseAdminClient } from "@/lib/supabase/admin"

export type ContactActionState = {
  message?: string
  success?: boolean
}

const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(120),
  email: z.email("Alamat email tidak valid.").max(254),
  phone: z.string().trim().max(40),
  subject: z.string().trim().min(3, "Subjek minimal 3 karakter.").max(150),
  message: z.string().trim().min(10, "Pesan minimal 10 karakter.").max(5000),
  website: z.string().max(0),
})

export async function submitContactMessage(
  _previousState: ContactActionState,
  formData: FormData
): Promise<ContactActionState> {
  const parsed = contactMessageSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") ?? "",
    subject: formData.get("subject"),
    message: formData.get("message"),
    website: formData.get("website") ?? "",
  })

  if (!parsed.success) {
    return {
      message: parsed.error.issues[0]?.message ?? "Periksa kembali data Anda.",
    }
  }

  const { name, email, phone, subject, message } = parsed.data
  const { error } = await createSupabaseAdminClient()
    .from("contact_messages")
    .insert({
      name,
      email: email.toLowerCase(),
      phone: phone || null,
      subject,
      message,
    })

  if (error) {
    console.error("Failed to save contact message", error)
    return {
      message: "Pesan belum dapat dikirim. Silakan coba kembali.",
    }
  }

  return {
    success: true,
    message:
      "Pesan Anda berhasil dikirim. Terima kasih telah menghubungi kami.",
  }
}
