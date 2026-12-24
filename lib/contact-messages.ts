import "server-only"

import type { ChannelDeliveryStatus } from "@/lib/contact-notifications"
import type { createSupabaseServerClient } from "@/lib/supabase/server"

type ServerSupabase = Awaited<ReturnType<typeof createSupabaseServerClient>>

export type ContactMessageListItem = {
  id: string
  name: string
  email: string
  subject: string
  message: string
  created_at: string
  read_at: string | null
  email_notification_status?: ChannelDeliveryStatus | null
  whatsapp_notification_status?: ChannelDeliveryStatus | null
}

export type ContactMessageDetail = ContactMessageListItem & {
  phone: string | null
  notification_error?: string | null
  notified_at?: string | null
}

function isMissingColumnError(error: { code?: string; message?: string } | null) {
  if (!error) return false
  const code = error.code ?? ""
  const message = error.message?.toLowerCase() ?? ""
  return (
    code === "42703" ||
    code === "PGRST204" ||
    message.includes("column") ||
    message.includes("schema cache")
  )
}

export async function listContactMessagesForStaff(params: {
  supabase: ServerSupabase
  q: string
  status: "" | "unread" | "read"
  page: number
  pageSize: number
}) {
  const buildQuery = (columns: string) => {
    let query = params.supabase
      .from("contact_messages")
      .select(columns, { count: "exact" })
      .order("created_at", { ascending: false })
      .range(
        (params.page - 1) * params.pageSize,
        params.page * params.pageSize - 1
      )

    if (params.q) {
      query = query.or(
        `name.ilike.%${params.q}%,email.ilike.%${params.q}%,subject.ilike.%${params.q}%`
      )
    }
    if (params.status === "unread") query = query.is("read_at", null)
    if (params.status === "read") query = query.not("read_at", "is", null)

    return query
  }

  const extendedColumns =
    "id,name,email,subject,message,created_at,read_at,email_notification_status,whatsapp_notification_status"
  const legacyColumns = "id,name,email,subject,message,created_at,read_at"

  let result = await buildQuery(extendedColumns)
  if (result.error && isMissingColumnError(result.error)) {
    result = await buildQuery(legacyColumns)
  }

  return {
    data: (result.data ?? []) as unknown as ContactMessageListItem[],
    count: result.count ?? 0,
    error: result.error,
  }
}

export async function getContactMessageDetailForStaff(
  supabase: ServerSupabase,
  id: string
) {
  const extendedColumns =
    "id,name,email,phone,subject,message,created_at,read_at,email_notification_status,whatsapp_notification_status,notification_error,notified_at"
  const legacyColumns =
    "id,name,email,phone,subject,message,created_at,read_at"

  let result = await supabase
    .from("contact_messages")
    .select(extendedColumns)
    .eq("id", id)
    .maybeSingle()

  if (result.error && isMissingColumnError(result.error)) {
    result = await supabase
      .from("contact_messages")
      .select(legacyColumns)
      .eq("id", id)
      .maybeSingle()
  }

  return {
    data: result.data as ContactMessageDetail | null,
    error: result.error,
  }
}
