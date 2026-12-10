import Link from "next/link"
import { z } from "zod"

import { ProductCreateDialog } from "./_components/product-create-dialog"
import { ProductOrderTable } from "./_components/product-order-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { requireStaff } from "@/lib/auth"
import { createSupabaseServerClient } from "@/lib/supabase/server"

const pageSize = 20
const statusSchema = z.enum(["draft", "published"])

function pageHref(page: number, q: string, status: string) {
  const params = new URLSearchParams()
  if (q) params.set("q", q)
  if (status) params.set("status", status)
  if (page > 1) params.set("page", String(page))
  const query = params.toString()
  return `/staffcthi/produk${query ? `?${query}` : ""}`
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>
}) {
  await requireStaff()
  const params = await searchParams
  const q = (params.q ?? "").trim().slice(0, 100)
  const parsedStatus = statusSchema.safeParse(params.status)
  const status = parsedStatus.success ? parsedStatus.data : ""
  const parsedPage = Number.parseInt(params.page ?? "1", 10)
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1
  const supabase = await createSupabaseServerClient()

  function buildProductsQuery(withSortOrder: boolean) {
    let query = supabase
      .from("products")
      .select(
        "id,name,slug,image_url,price,is_pinned,is_preorder,preorder_days,status",
        {
          count: "exact",
        }
      )
      .is("deleted_at", null)
      .order("is_pinned", { ascending: false })
    if (withSortOrder) {
      query = query.order("sort_order", { ascending: true })
    }
    query = query
      .order("created_at", { ascending: false })
      .order("id", { ascending: true })
      .range((page - 1) * pageSize, page * pageSize - 1)
    if (q) query = query.ilike("name", `%${q}%`)
    if (status) query = query.eq("status", status)
    return query
  }

  let sortOrderAvailable = true
  const [productsResult, articlesResult, pinnedCountResult] = await Promise.all([
    buildProductsQuery(true),
    supabase
      .from("articles")
      .select("id,title")
      .is("deleted_at", null)
      .order("title"),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("is_pinned", true)
      .is("deleted_at", null),
  ])

  let { data: products, count, error } = productsResult
  const { data: articles, error: articlesError } = articlesResult
  const { count: pinnedProductsCount, error: pinnedCountError } =
    pinnedCountResult

  if (error?.code === "42703") {
    sortOrderAvailable = false
    const fallbackResult = await buildProductsQuery(false)
    products = fallbackResult.data
    count = fallbackResult.count
    error = fallbackResult.error
  }

  if (error) {
    console.error("Failed to load admin products", error)
    throw new Error("Daftar produk tidak dapat dimuat.")
  }
  if (articlesError) {
    console.error("Failed to load articles for product form", articlesError)
    throw new Error("Daftar artikel tidak dapat dimuat.")
  }
  if (pinnedCountError) {
    console.error("Failed to count pinned products", pinnedCountError)
    throw new Error("Status pin produk tidak dapat dimuat.")
  }

  const pinnedCount = pinnedProductsCount ?? 0
  const total = count ?? 0
  const pageCount = Math.max(1, Math.ceil(total / pageSize))

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold">
            Katalog Produk
          </h1>
          <p className="mt-1 text-muted-foreground">
            Kelola informasi, harga, pemesanan, artikel, dan testimoni produk.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={pinnedCount >= 2 ? "default" : "secondary"}>
            Pin Beranda: {pinnedCount}/2
          </Badge>
          <ProductCreateDialog articles={articles} />
        </div>
      </header>

      <form
        className="shadow-surface grid gap-3 overflow-hidden rounded-xl border border-border bg-card p-4 sm:grid-cols-[1fr_12rem_auto] max-[560px]:max-w-full"
        method="get"
      >
        <input
          aria-label="Cari produk"
          className="h-9 rounded-md border bg-background px-3 text-sm"
          defaultValue={q}
          maxLength={100}
          name="q"
          placeholder="Cari nama produk..."
        />
        <select
          aria-label="Filter status"
          className="h-9 rounded-md border bg-background px-3 text-sm"
          defaultValue={status}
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

      <ProductOrderTable
        isFiltered={Boolean(q || status)}
        pinnedCount={pinnedCount}
        products={products ?? []}
        sortOrderAvailable={sortOrderAvailable}
        startIndex={(page - 1) * pageSize}
        total={total}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground max-[760px]:items-start max-[560px]:flex-col [&>div]:max-[560px]:max-w-full [&>div]:max-[560px]:flex-wrap">
        <p>
          Menampilkan {total ? (page - 1) * pageSize + 1 : 0}–
          {Math.min(page * pageSize, total)} dari {total} produk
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
