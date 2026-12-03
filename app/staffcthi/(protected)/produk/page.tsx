import Image from "next/image"
import Link from "next/link"
import { z } from "zod"

import { ProductCreateDialog } from "./_components/product-create-dialog"
import {
  DeleteProductButton,
  ToggleProductPinButton,
} from "./_components/product-list-actions"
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
import { parseProductImages } from "@/lib/product-images"
import { createSupabaseServerClient } from "@/lib/supabase/server"

const pageSize = 10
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
    .order("created_at", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1)
  if (q) query = query.ilike("name", `%${q}%`)
  if (status) query = query.eq("status", status)
  const [
    { data: products, count, error },
    { data: articles, error: articlesError },
  ] = await Promise.all([
    query,
    supabase
      .from("articles")
      .select("id,title")
      .is("deleted_at", null)
      .order("title"),
  ])

  if (error) {
    console.error("Failed to load admin products", error)
    throw new Error("Daftar produk tidak dapat dimuat.")
  }
  if (articlesError) {
    console.error("Failed to load articles for product form", articlesError)
    throw new Error("Daftar artikel tidak dapat dimuat.")
  }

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
        <ProductCreateDialog articles={articles} />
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

      <div className="shadow-surface overflow-hidden rounded-xl border border-border bg-card max-[560px]:max-w-full">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produk</TableHead>
              <TableHead>Harga</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length ? (
              products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="max-w-72 whitespace-normal">
                    <div className="flex items-center gap-3">
                      {(() => {
                        const images = parseProductImages(product.image_url)
                        const primaryImage = images[0] ?? null
                        return (
                          <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted">
                            {primaryImage ? (
                              <Image
                                alt=""
                                className="object-cover"
                                fill
                                sizes="56px"
                                src={primaryImage}
                              />
                            ) : null}
                            {images.length > 1 ? (
                              <span className="absolute bottom-0.5 right-0.5 rounded bg-surface/90 px-1 text-[10px] font-semibold text-text shadow-xs">
                                {images.length}
                              </span>
                            ) : null}
                          </div>
                        )
                      })()}
                      <div className="flex flex-col gap-1">
                        <span className="font-medium">{product.name}</span>
                        <div className="flex flex-wrap gap-1">
                          {product.is_pinned ? (
                            <Badge variant="default">Pin Beranda</Badge>
                          ) : null}
                          {product.is_preorder ? (
                            <Badge className="w-fit" variant="outline">
                              {product.preorder_days
                                ? `Pre-Order ${product.preorder_days} hari`
                                : "Pre-Order"}
                            </Badge>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {new Intl.NumberFormat("id-ID", {
                      style: "currency",
                      currency: "IDR",
                      maximumFractionDigits: 0,
                    }).format(product.price)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        product.status === "published" ? "default" : "secondary"
                      }
                    >
                      {product.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-48 truncate text-muted-foreground">
                    {product.slug}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <ToggleProductPinButton
                        productId={product.id}
                        isPinned={Boolean(product.is_pinned)}
                      />
                      <Button
                        nativeButton={false}
                        render={<Link href={`/staffcthi/produk/${product.id}`} />}
                        size="sm"
                        variant="outline"
                      >
                        Ubah
                      </Button>
                      <DeleteProductButton productId={product.id} />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  className="py-10 text-center text-muted-foreground"
                  colSpan={5}
                >
                  Belum ada produk.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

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
