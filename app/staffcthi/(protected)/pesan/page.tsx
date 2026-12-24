import Link from "next/link"
import { z } from "zod"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { requireStaff } from "@/lib/auth"
import { listContactMessagesForStaff } from "@/lib/contact-messages"
import { createSupabaseServerClient } from "@/lib/supabase/server"

const pageSize = 20
const statusSchema = z.enum(["unread", "read"])

function pageHref(page: number, q: string, status: string) {
  const params = new URLSearchParams()
  if (q) params.set("q", q)
  if (status) params.set("status", status)
  if (page > 1) params.set("page", String(page))
  const query = params.toString()
  return `/staffcthi/pesan${query ? `?${query}` : ""}`
}

function getDeliveryBadges(message: {
  email_notification_status?: string | null
  whatsapp_notification_status?: string | null
}) {
  const badges: Array<{
    key: string
    label: string
    variant: "secondary" | "destructive" | "outline"
  }> = []

  if (message.email_notification_status === "sent") {
    badges.push({ key: "email", label: "Email terkirim", variant: "outline" })
  } else if (message.email_notification_status === "failed") {
    badges.push({ key: "email", label: "Email gagal", variant: "destructive" })
  }

  if (message.whatsapp_notification_status === "sent") {
    badges.push({ key: "wa", label: "WA terkirim", variant: "outline" })
  } else if (message.whatsapp_notification_status === "failed") {
    badges.push({ key: "wa", label: "WA gagal", variant: "destructive" })
  }

  return badges
}

export default async function ContactMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>
}) {
  await requireStaff()
  const params = await searchParams
  const q = (params.q ?? "")
    .replace(/[(),"'\\%_*]/g, " ")
    .trim()
    .slice(0, 100)
  const parsedStatus = statusSchema.safeParse(params.status)
  const status = parsedStatus.success ? parsedStatus.data : ""
  const parsedPage = Number.parseInt(params.page ?? "1", 10)
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1
  const supabase = await createSupabaseServerClient()

  const [messagesResult, unreadResult] = await Promise.all([
    listContactMessagesForStaff({
      supabase,
      q,
      status,
      page,
      pageSize,
    }),
    supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .is("read_at", null),
  ])

  if (messagesResult.error) {
    console.error("Failed to load contact messages", messagesResult.error)
    throw new Error("Inbox pesan tidak dapat dimuat.")
  }
  if (unreadResult.error) {
    console.error("Failed to count unread contact messages", unreadResult.error)
    throw new Error("Jumlah pesan belum dibaca tidak dapat dimuat.")
  }

  const messages = messagesResult.data
  const total = messagesResult.count
  const pageCount = Math.max(1, Math.ceil(total / pageSize))

  return (
    <section className="space-y-6">
      <header>
        <h1 className="font-heading text-2xl font-semibold">Inbox Pesan</h1>
        <p className="mt-1 text-muted-foreground">
          {unreadResult.count ?? 0} pesan belum dibaca.
        </p>
      </header>

      <form
        className="shadow-surface grid gap-3 overflow-hidden rounded-xl border border-border bg-card p-4 sm:grid-cols-[1fr_12rem_auto] max-[560px]:max-w-full"
        method="get"
      >
        <input
          aria-label="Cari pesan"
          className="h-9 rounded-md border bg-background px-3 text-sm"
          defaultValue={q}
          maxLength={100}
          name="q"
          placeholder="Cari nama, email, atau subjek..."
        />
        <select
          aria-label="Filter status pesan"
          className="h-9 rounded-md border bg-background px-3 text-sm"
          defaultValue={status}
          name="status"
        >
          <option value="">Semua pesan</option>
          <option value="unread">Belum dibaca</option>
          <option value="read">Sudah dibaca</option>
        </select>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      <div className="shadow-surface overflow-hidden rounded-xl border border-border bg-card max-[560px]:max-w-full">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Pengirim</TableHead>
              <TableHead>Subjek dan pesan</TableHead>
              <TableHead>Diterima</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {messages.length ? (
              messages.map((message) => {
                const detailHref = `/staffcthi/pesan/${message.id}`
                const deliveryBadges = getDeliveryBadges(message)
                const isUnread = !message.read_at
                return (
                  <TableRow
                    className={isUnread ? "bg-primary/4" : undefined}
                    key={message.id}
                  >
                    <TableCell className="max-w-56 whitespace-normal">
                      <Link className="group block" href={detailHref}>
                        <span className="inline-flex items-center gap-2 font-medium group-hover:underline">
                          {isUnread ? (
                            <span
                              aria-hidden="true"
                              className="size-2 shrink-0 rounded-full bg-primary"
                            />
                          ) : null}
                          <span className={isUnread ? "font-semibold" : undefined}>
                            {message.name}
                          </span>
                        </span>
                        <span className="mt-0.5 block break-all text-xs text-muted-foreground">
                          {message.email}
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell className="max-w-lg whitespace-normal">
                      <Link className="group block" href={detailHref}>
                        <span
                          className={
                            isUnread
                              ? "font-semibold group-hover:underline"
                              : "font-medium group-hover:underline"
                          }
                        >
                          {message.subject}
                        </span>
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                          {message.message}
                        </p>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link
                        className="block text-muted-foreground hover:text-foreground hover:underline"
                        href={detailHref}
                      >
                        {new Date(message.created_at).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "Asia/Jakarta",
                        })}{" "}
                        WIB
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge
                          className={
                            isUnread
                              ? undefined
                              : "border border-primary/20 bg-primary-soft text-primary-soft-foreground"
                          }
                          variant={isUnread ? "default" : "secondary"}
                        >
                          {isUnread ? "Baru" : "Sudah dibaca"}
                        </Badge>
                        {deliveryBadges.map((badge) => (
                          <Badge key={badge.key} variant={badge.variant}>
                            {badge.label}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        nativeButton={false}
                        render={<Link href={detailHref} />}
                        size="sm"
                        variant={isUnread ? "default" : "outline"}
                      >
                        Buka
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell
                  className="py-10 text-center text-muted-foreground"
                  colSpan={5}
                >
                  Belum ada pesan yang sesuai.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground max-[760px]:items-start max-[560px]:flex-col [&>div]:max-[560px]:max-w-full [&>div]:max-[560px]:flex-wrap">
        <p>
          Menampilkan {total ? (page - 1) * pageSize + 1 : 0}–
          {Math.min(page * pageSize, total)} dari {total} pesan
        </p>
        <div className="flex gap-2">
          <Button
            nativeButton={false}
            disabled={page <= 1}
            render={<Link href={pageHref(Math.max(1, page - 1), q, status)} />}
            size="sm"
            variant="outline"
          >
            Sebelumnya
          </Button>
          <Button
            nativeButton={false}
            disabled={page >= pageCount}
            render={
              <Link
                href={pageHref(Math.min(pageCount, page + 1), q, status)}
              />
            }
            size="sm"
            variant="outline"
          >
            Berikutnya
          </Button>
        </div>
      </div>
    </section>
  )
}
