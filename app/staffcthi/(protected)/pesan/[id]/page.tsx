import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { z } from "zod"

import { setContactMessageReadStatus } from "@/app/staffcthi/(protected)/pesan/actions"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { requireStaff } from "@/lib/auth"
import { createSupabaseServerClient } from "@/lib/supabase/server"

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
  const { data: message, error } = await supabase
    .from("contact_messages")
    .select("id,name,email,phone,subject,message,created_at,read_at")
    .eq("id", id.data)
    .maybeSingle()

  if (error) {
    console.error("Failed to load contact message", error)
    throw new Error("Pesan tidak dapat dimuat.")
  }
  if (!message) notFound()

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

      <Card>
        <CardHeader className="border-b">
          <p className="text-sm text-muted-foreground">
            Diterima{" "}
            {new Date(message.created_at).toLocaleString("id-ID", {
              dateStyle: "full",
              timeStyle: "short",
            })}
          </p>
          <CardTitle className="text-2xl">{message.subject}</CardTitle>
        </CardHeader>
        <CardContent className="gap-6">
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
          <form action={setContactMessageReadStatus}>
            <input name="messageId" type="hidden" value={message.id} />
            <input
              name="read"
              type="hidden"
              value={message.read_at ? "unread" : "read"}
            />
            <Button type="submit" variant="outline">
              {message.read_at
                ? "Tandai belum dibaca"
                : "Tandai sudah dibaca"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </section>
  )
}
