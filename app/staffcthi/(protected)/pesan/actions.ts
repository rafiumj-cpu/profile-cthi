"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import { requireStaff } from "@/lib/auth"
import { createSupabaseServerClient } from "@/lib/supabase/server"

const readStatusSchema = z.enum(["read", "unread"])

export type MarkReadResult =
  | { ok: true; readAt: string; justMarkedRead: boolean }
  | { ok: false; error: string }

export type ToggleReadResult =
  | { ok: true; readAt: string | null }
  | { ok: false; error: string }

function revalidateContactMessageRoutes(messageId: string) {
  revalidatePath("/staffcthi")
  revalidatePath("/staffcthi/pesan")
  revalidatePath(`/staffcthi/pesan/${messageId}`)
}

export async function markContactMessageAsRead(
  messageId: string
): Promise<MarkReadResult> {
  await requireStaff()

  const id = z.uuid().safeParse(messageId)
  if (!id.success) {
    return { ok: false, error: "ID pesan tidak valid." }
  }

  const nowIso = new Date().toISOString()
  const supabase = await createSupabaseServerClient()
  const { data: updated, error: updateError } = await supabase
    .from("contact_messages")
    .update({ read_at: nowIso })
    .eq("id", id.data)
    .is("read_at", null)
    .select("id, read_at")
    .maybeSingle()

  if (updateError) {
    console.error("Failed to mark contact message as read", updateError)
    return {
      ok: false,
      error: "Status pesan tidak dapat diperbarui menjadi sudah dibaca.",
    }
  }

  if (updated) {
    revalidateContactMessageRoutes(id.data)
    return {
      ok: true,
      readAt: updated.read_at ?? nowIso,
      justMarkedRead: true,
    }
  }

  const { data: existing, error: fetchError } = await supabase
    .from("contact_messages")
    .select("id, read_at")
    .eq("id", id.data)
    .maybeSingle()

  if (fetchError) {
    console.error("Failed to verify contact message read status", fetchError)
    return { ok: false, error: "Status baca pesan tidak dapat diperiksa." }
  }

  if (!existing) {
    return { ok: false, error: "Pesan tidak ditemukan atau akses ditolak." }
  }

  if (existing.read_at) {
    return { ok: true, readAt: existing.read_at, justMarkedRead: false }
  }

  return {
    ok: false,
    error: "Status pesan belum dapat diperbarui. Silakan coba lagi.",
  }
}

export async function toggleContactMessageReadStatus(
  messageId: string,
  read: "read" | "unread"
): Promise<ToggleReadResult> {
  await requireStaff()

  const id = z.uuid().safeParse(messageId)
  const parsedRead = readStatusSchema.safeParse(read)
  if (!id.success || !parsedRead.success) {
    return { ok: false, error: "Status atau ID pesan tidak valid." }
  }

  const nextReadAt =
    parsedRead.data === "read" ? new Date().toISOString() : null
  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase
    .from("contact_messages")
    .update({ read_at: nextReadAt })
    .eq("id", id.data)
    .select("id, read_at")
    .maybeSingle()

  if (error) {
    console.error("Failed to update contact message read status", error)
    return { ok: false, error: "Status pesan tidak dapat diperbarui." }
  }

  if (!data) {
    return { ok: false, error: "Pesan tidak ditemukan atau akses ditolak." }
  }

  revalidateContactMessageRoutes(id.data)
  return { ok: true, readAt: data.read_at }
}

export async function setContactMessageReadStatus(formData: FormData) {
  await requireStaff()

  const id = z.uuid().safeParse(formData.get("messageId"))
  const read = readStatusSchema.safeParse(formData.get("read"))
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

  revalidateContactMessageRoutes(id.data)
  redirect(`/staffcthi/pesan/${id.data}`)
}
