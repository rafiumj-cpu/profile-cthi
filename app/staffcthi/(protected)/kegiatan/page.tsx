import Link from "next/link"
import { z } from "zod"

import { ActivityCreateDialog } from "./_components/activity-create-dialog"
import {
  DeleteActivityButton,
  ToggleActivityPinButton,
} from "./_components/activity-list-actions"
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
import { formatTitleCase } from "@/lib/title-case"

const pageSize = 10
const activityStatusSchema = z.enum(["draft", "published"])

function pageHref(page: number, q: string, status: string) {
  const params = new URLSearchParams()
  if (q) params.set("q", q)
  if (status) params.set("status", status)
  if (page > 1) params.set("page", String(page))
  const query = params.toString()
  return `/staffcthi/kegiatan${query ? `?${query}` : ""}`
}

export default async function AdminActivitiesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string
    status?: string
    page?: string
  }>
}) {
  await requireStaff()
  const params = await searchParams
  const q = (params.q ?? "").trim().slice(0, 100)
  const status = activityStatusSchema.safeParse(params.status)
  const statusValue = status.success ? status.data : ""
  const parsedPage = Number.parseInt(params.page ?? "1", 10)
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1
  const supabase = await createSupabaseServerClient()
  let query = supabase
    .from("activities")
    .select("id,title,slug,event_date,status,is_pinned,cover_url", {
      count: "exact",
    })
    .order("is_pinned", { ascending: false })
    .order("event_date", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1)
  if (q) query = query.ilike("title", `%${q}%`)
  if (statusValue) query = query.eq("status", statusValue)
  const [
    { data: products, error: productsError },
    { data: activities, count, error },
    { count: pinnedActivitiesCount, error: pinnedCountError },
  ] = await Promise.all([
    supabase
      .from("products")
      .select("id,name")
      .is("deleted_at", null)
      .order("name"),
    query,
    supabase
      .from("activities")
      .select("id", { count: "exact", head: true })
      .eq("is_pinned", true),
  ])

  if (productsError) {
    console.error("Failed to load products for activity form", productsError)
    throw new Error("Daftar produk tidak dapat dimuat.")
  }
  if (error) {
    console.error("Failed to load admin activities", error)
    throw new Error("Daftar kegiatan tidak dapat dimuat.")
  }
  if (pinnedCountError) {
    console.error("Failed to count pinned activities", pinnedCountError)
    throw new Error("Status pin kegiatan tidak dapat dimuat.")
  }

  const pinnedCount = pinnedActivitiesCount ?? 0

  const { data: activityProducts, error: activityProductsError } =
    activities.length
      ? await supabase
          .from("activity_products")
          .select("activity_id,product_id")
          .in(
            "activity_id",
            activities.map((activity) => activity.id)
          )
      : { data: [], error: null }

  if (activityProductsError) {
    console.error("Failed to load products linked to activities", {
      code: activityProductsError.code,
      details: activityProductsError.details,
      hint: activityProductsError.hint,
      message: activityProductsError.message,
    })
    throw new Error("Produk terkait kegiatan tidak dapat dimuat.")
  }

  const productNames = new Map(
    products.map((product) => [product.id, product.name])
  )
  const productsByActivity = new Map<
    string,
    Array<{ id: string; name: string }>
  >()
  for (const assignment of activityProducts) {
    const name = productNames.get(assignment.product_id)
    if (!name) continue
    const linkedProducts = productsByActivity.get(assignment.activity_id) ?? []
    linkedProducts.push({ id: assignment.product_id, name })
    productsByActivity.set(assignment.activity_id, linkedProducts)
  }

  const total = count ?? 0
  const pageCount = Math.max(1, Math.ceil(total / pageSize))

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold">
            Dokumentasi Kegiatan
          </h1>
          <p className="mt-1 text-muted-foreground">
            Kelola kegiatan, produk terkait, dokumentasi foto, dan publikasi.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={pinnedCount >= 2 ? "default" : "secondary"}>
            Pin Beranda: {pinnedCount}/2
          </Badge>
          <ActivityCreateDialog products={products} />
        </div>
      </header>

      <form
        className="shadow-surface grid gap-3 overflow-hidden rounded-xl border border-border bg-card p-4 max-[560px]:max-w-full md:grid-cols-[1fr_12rem_auto]"
        method="get"
      >
        <input
          aria-label="Cari judul kegiatan"
          className="h-9 rounded-md border bg-background px-3 text-sm"
          defaultValue={q}
          name="q"
          placeholder="Cari kegiatan..."
        />
        <select
          aria-label="Filter status"
          className="h-9 rounded-md border bg-background px-3 text-sm"
          defaultValue={statusValue}
          name="status"
        >
          <option value="">Semua status</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      <div className="shadow-surface overflow-hidden rounded-xl border border-border bg-card max-[560px]:max-w-full">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Judul</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead>Produk terkait</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activities.length ? (
              activities.map((activity) => {
                const relatedProducts =
                  productsByActivity.get(activity.id) ?? []

                return (
                  <TableRow key={activity.id}>
                    <TableCell className="max-w-72 font-medium whitespace-normal">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>{formatTitleCase(activity.title)}</span>
                        {activity.is_pinned ? (
                          <Badge variant="default">Pin Beranda</Badge>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell>
                      {new Date(
                        `${activity.event_date}T00:00:00`
                      ).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </TableCell>
                    <TableCell className="max-w-64 whitespace-normal">
                      {relatedProducts.length ? (
                        <div className="flex flex-wrap gap-1">
                          {relatedProducts.map((product) => (
                            <Badge key={product.id} variant="secondary">
                              {product.name}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          activity.status === "published"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {activity.status}
                      </Badge>
                      {!activity.cover_url && activity.status === "draft" ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                          Sampul belum dipilih
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className="max-w-48 truncate text-muted-foreground">
                      {activity.slug}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <ToggleActivityPinButton
                          activityId={activity.id}
                          isPinned={Boolean(activity.is_pinned)}
                          pinnedCount={pinnedCount}
                        />
                        <Button
                          nativeButton={false}
                          render={
                            <Link href={`/staffcthi/kegiatan/${activity.id}`} />
                          }
                          size="sm"
                          variant="outline"
                        >
                          Ubah
                        </Button>
                        <DeleteActivityButton activityId={activity.id} />
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell
                  className="py-10 text-center text-muted-foreground"
                  colSpan={6}
                >
                  Belum ada kegiatan.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground max-[760px]:items-start max-[560px]:flex-col [&>div]:max-[560px]:max-w-full [&>div]:max-[560px]:flex-wrap">
        <p>
          Menampilkan {total ? (page - 1) * pageSize + 1 : 0}–
          {Math.min(page * pageSize, total)} dari {total} kegiatan
        </p>
        <div className="flex gap-2">
          <Button
            nativeButton={false}
            disabled={page <= 1}
            render={
              <Link href={pageHref(Math.max(1, page - 1), q, statusValue)} />
            }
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
                href={pageHref(Math.min(pageCount, page + 1), q, statusValue)}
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
