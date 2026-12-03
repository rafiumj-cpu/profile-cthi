"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import { requireStaff } from "@/lib/auth"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export async function setContactMessageReadStatus(formData: FormData) {
  await requireStaff()

  const id = z.uuid().safeParse(formData.get("messageId"))
  const read = z.enum(["read", "unread"]).safeParse(formData.get("read"))
  if (!id.success || !read.success) {
    throw new Error("Status atau ID pesan tidak valid.")
  }

  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase
    .from("contact_messages")
    .update({ read_at: read.data === "read" ? new Date().toISOString() : null })
    .eq("id", id.data)
    .select("id")
    .maybeSingle()

  if (error) {
    console.error("Failed to update contact message read status", error)
    throw new Error("Status pesan tidak dapat diperbarui.")
  }
  if (!data) {
    throw new Error("Pesan tidak ditemukan atau akses ditolak.")
  }

  revalidatePath("/staffcthi/pesan")
  revalidatePath(`/staffcthi/pesan/${id.data}`)
  redirect(`/staffcthi/pesan/${id.data}`)
}
