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
import { createSupabaseServerClient } from "@/lib/supabase/server"

const pageSize = 20
const statusSchema = z.enum(["unread", "read"])

function pageHref(page: number, q: string, status: string) {
  const params = new URLSearchParams()
  if (q) params.set("q", q)
  if (status) params.set("status", status)
  if (page > 1) params.set("page", String(page))
  const query = params.toString()
  return `/admin/pesan${query ? `?${query}` : ""}`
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

  let query = supabase
    .from("contact_messages")
    .select("id,name,email,subject,message,created_at,read_at", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1)

  if (q) {
    query = query.or(
      `name.ilike.%${q}%,email.ilike.%${q}%,subject.ilike.%${q}%`
    )
  }
  if (status === "unread") query = query.is("read_at", null)
  if (status === "read") query = query.not("read_at", "is", null)

  const [{ data: messages, count, error }, unreadResult] = await Promise.all([
    query,
    supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .is("read_at", null),
  ])

  if (error) {
    console.error("Failed to load contact messages", error)
    throw new Error("Inbox pesan tidak dapat dimuat.")
  }
  if (unreadResult.error) {
    console.error("Failed to count unread contact messages", unreadResult.error)
    throw new Error("Jumlah pesan belum dibaca tidak dapat dimuat.")
  }

  const total = count ?? 0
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
        className="grid gap-3 overflow-hidden rounded-xl border border-border bg-card p-4 shadow-[0_10px_28px_rgb(20_32_26/4%)] sm:grid-cols-[1fr_12rem_auto] max-[560px]:max-w-full"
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

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_10px_28px_rgb(20_32_26/4%)] max-[560px]:max-w-full">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Pengirim</TableHead>
              <TableHead>Subjek dan pesan</TableHead>
              <TableHead>Diterima</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {messages.length ? (
              messages.map((message) => (
                <TableRow key={message.id}>
                  <TableCell className="max-w-56 whitespace-normal">
                    <Link
                      className="font-medium hover:underline"
                      href={`/admin/pesan/${message.id}`}
                    >
                      {message.name}
                    </Link>
                    <p className="break-all text-xs text-muted-foreground">
                      {message.email}
                    </p>
                  </TableCell>
                  <TableCell className="max-w-lg whitespace-normal">
                    <Link
                      className="font-medium hover:underline"
                      href={`/admin/pesan/${message.id}`}
                    >
                      {message.subject}
                    </Link>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {message.message}
                    </p>
                  </TableCell>
                  <TableCell>
                    {new Date(message.created_at).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={message.read_at ? "secondary" : "default"}
                    >
                      {message.read_at ? "Sudah dibaca" : "Baru"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  className="py-10 text-center text-muted-foreground"
                  colSpan={4}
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
