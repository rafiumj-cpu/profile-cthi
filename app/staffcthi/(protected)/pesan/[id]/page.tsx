import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { z } from "zod"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { requireStaff } from "@/lib/auth"
import { getContactMessageDetailForStaff } from "@/lib/contact-messages"
import { createSupabaseServerClient } from "@/lib/supabase/server"

import { MessageReadPanel } from "./_components/message-read-panel"

function getChannelBadgeProps(status: string | null | undefined): {
  label: string
  variant: "default" | "secondary" | "destructive" | "outline"
} {
  switch (status) {
    case "sent":
      return { label: "Terkirim", variant: "default" }
    case "failed":
      return { label: "Gagal", variant: "destructive" }
    case "not_configured":
      return { label: "Belum dikonfigurasi", variant: "outline" }
    default:
      return { label: "Dilewati", variant: "secondary" }
  }
}

export default async function ContactMessageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireStaff()
  const { id: rawId } = await params
  const id = z.uuid().safeParse(rawId)
  if (!id.success) notFound()

  const supabase = await createSupabaseServerClient()
  const { data: message, error } = await getContactMessageDetailForStaff(
    supabase,
    id.data
  )

  if (error) {
    console.error("Failed to load contact message", error)
    throw new Error("Pesan tidak dapat dimuat.")
  }
  if (!message) notFound()

  const hasDeliveryInfo = Boolean(
    message.email_notification_status || message.whatsapp_notification_status
  )
  const emailBadge = getChannelBadgeProps(message.email_notification_status)
  const whatsappBadge = getChannelBadgeProps(
    message.whatsapp_notification_status
  )
  const createdAtLabel = `${new Date(message.created_at).toLocaleString(
    "id-ID",
    {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    }
  )} WIB`

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <Button
        nativeButton={false}
        render={<Link href="/staffcthi/pesan" />}
        variant="ghost"
      >
        <ArrowLeft aria-hidden="true" />
        Kembali ke inbox
      </Button>

      <MessageReadPanel
        createdAtLabel={createdAtLabel}
        initialReadAt={message.read_at}
        messageId={message.id}
        subject={message.subject}
      >
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Nama</dt>
            <dd className="font-medium">{message.name}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Email</dt>
            <dd>
              <a className="break-all underline" href={`mailto:${message.email}`}>
                {message.email}
              </a>
            </dd>
          </div>
          {message.phone ? (
            <div>
              <dt className="text-muted-foreground">Telepon</dt>
              <dd>
                <a className="underline" href={`tel:${message.phone}`}>
                  {message.phone}
                </a>
              </dd>
            </div>
          ) : null}
        </dl>

        <div className="border-t pt-6">
          <h2 className="font-medium">Isi pesan</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
            {message.message}
          </p>
        </div>

        {hasDeliveryInfo ? (
          <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-medium">Status Notifikasi Admin</h2>
              {message.notified_at ? (
                <span className="text-xs text-muted-foreground">
                  Dikirim{" "}
                  {new Date(message.notified_at).toLocaleString("id-ID", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Asia/Jakarta",
                  })}{" "}
                  WIB
                </span>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Email:</span>
                <Badge variant={emailBadge.variant}>{emailBadge.label}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">WhatsApp:</span>
                <Badge variant={whatsappBadge.variant}>
                  {whatsappBadge.label}
                </Badge>
              </div>
            </div>
            {message.notification_error ? (
              <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {message.notification_error}
              </p>
            ) : null}
          </div>
        ) : null}
      </MessageReadPanel>
    </section>
  )
}
