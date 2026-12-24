import Link from "next/link"
import { ArrowRight, CalendarDays, FileText, Mail, Package } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { requireStaff } from "@/lib/auth"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export default async function AdminDashboardPage() {
  const staff = await requireStaff()
  const supabase = await createSupabaseServerClient()

  const [
    publishedArticles,
    draftArticles,
    publishedProducts,
    totalProducts,
    publishedActivities,
    totalActivities,
    unreadMessages,
  ] = await Promise.all([
    supabase
      .from("articles")
      .select("id", { count: "exact", head: true })
      .eq("status", "published")
      .is("deleted_at", null),
    supabase
      .from("articles")
      .select("id", { count: "exact", head: true })
      .eq("status", "draft")
      .is("deleted_at", null),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("status", "published")
      .is("deleted_at", null),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null),
    supabase
      .from("activities")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase.from("activities").select("id", { count: "exact", head: true }),
    supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .is("read_at", null),
  ])

  const stats = [
    {
      label: "Artikel",
      value: publishedArticles.count ?? 0,
      note: `${draftArticles.count ?? 0} draft aktif`,
      href: "/staffcthi/artikel",
      icon: FileText,
    },
    {
      label: "Produk",
      value: publishedProducts.count ?? 0,
      note: `${totalProducts.count ?? 0} total produk`,
      href: "/staffcthi/produk",
      icon: Package,
    },
    {
      label: "Kegiatan",
      value: publishedActivities.count ?? 0,
      note: `${totalActivities.count ?? 0} total kegiatan`,
      href: "/staffcthi/kegiatan",
      icon: CalendarDays,
    },
    {
      label: "Pesan Baru",
      value: unreadMessages.count ?? 0,
      note: "Belum dibaca di inbox",
      href: "/staffcthi/pesan",
      icon: Mail,
    },
  ]

  return (
    <section className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold">Dashboard</h1>
          <p className="mt-1 text-muted-foreground">
            Selamat datang, {staff.full_name}. Kelola konten publik dan inbox
            pesan dari satu tempat.
          </p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href="/" rel="noopener noreferrer" target="_blank" />}
          variant="outline"
        >
          Lihat Website <ArrowRight aria-hidden="true" />
        </Button>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ icon: Icon, ...item }) => (
          <Link className="group block" href={item.href} key={item.href}>
            <Card className="h-full transition-shadow group-hover:shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardDescription>{item.label}</CardDescription>
                <Icon
                  aria-hidden="true"
                  className="size-4 text-muted-foreground transition-colors group-hover:text-primary"
                />
              </CardHeader>
              <CardContent>
                <CardTitle className="text-3xl font-semibold">
                  {item.value}
                </CardTitle>
                <p className="text-xs text-muted-foreground">{item.note}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold">Akses cepat</h2>
        <div className="flex flex-wrap gap-2.5">
          <Button
            nativeButton={false}
            render={<Link href="/staffcthi/artikel/baru" />}
          >
            Tulis artikel baru
          </Button>
          <Button
            nativeButton={false}
            render={<Link href="/staffcthi/produk/baru" />}
            variant="outline"
          >
            Tambah produk
          </Button>
          <Button
            nativeButton={false}
            render={<Link href="/staffcthi/kegiatan/baru" />}
            variant="outline"
          >
            Tambah kegiatan
          </Button>
          <Button
            nativeButton={false}
            render={<Link href="/staffcthi/harga-bawang" />}
            variant="outline"
          >
            Kelola harga bawang
          </Button>
          {staff.role === "super_admin" ? (
            <Button
              nativeButton={false}
              render={<Link href="/staffcthi/profil-company" />}
              variant="outline"
            >
              Edit profil perusahaan
            </Button>
          ) : null}
        </div>
      </section>
    </section>
  )
}
