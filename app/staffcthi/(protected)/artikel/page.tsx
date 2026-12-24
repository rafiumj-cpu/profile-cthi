import Link from "next/link"

import { ArticleCreateDialog } from "./_components/article-create-dialog"
import {
  DeleteArticleButton,
  RestoreArticleButton,
  ToggleArticlePinButton,
} from "./_components/article-list-actions"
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
import { z } from "zod"

const pageSize = 10
const statuses = ["draft", "published", "archived"] as const

function makePageUrl(
  page: number,
  params: { q: string; status: string; category: string; trash: boolean }
) {
  const search = new URLSearchParams()
  if (params.q) search.set("q", params.q)
  if (params.status) search.set("status", params.status)
  if (params.category) search.set("category", params.category)
  if (params.trash) search.set("trash", "1")
  if (page > 1) search.set("page", String(page))
  const query = search.toString()
  return `/staffcthi/artikel${query ? `?${query}` : ""}`
}

export default async function AdminArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string
    status?: string
    category?: string
    page?: string
    trash?: string
  }>
}) {
  const staff = await requireStaff()
  const params = await searchParams
  const isTrash = params.trash === "1" && staff.role === "super_admin"
  const search = (params.q ?? "").trim().slice(0, 100)
  const status = statuses.includes(params.status as (typeof statuses)[number])
    ? params.status!
    : ""
  const categoryId = z.uuid().safeParse(params.category).success
    ? params.category!
    : ""
  const parsedPage = Number.parseInt(params.page ?? "1", 10)
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1
  const supabase = await createSupabaseServerClient()

  const [
    { data: categories, error: categoriesError },
    { data: tags, error: tagsError },
    { data: products, error: productsError },
    articleQuery,
    { count: pinnedArticlesCount, error: pinnedCountError },
  ] = await Promise.all([
    supabase.from("categories").select("id,name").order("name"),
    supabase.from("tags").select("id,name").order("name"),
    supabase
      .from("products")
      .select("id,name")
      .is("deleted_at", null)
      .order("name"),
    (() => {
      let query = supabase
        .from("articles")
        .select(
          "id,title,slug,status,is_pinned,category_id,updated_at,deleted_at",
          {
            count: "exact",
          }
        )
        .order("is_pinned", { ascending: false })
        .order("updated_at", { ascending: false })
        .range((page - 1) * pageSize, page * pageSize - 1)

      query = isTrash
        ? query.not("deleted_at", "is", null)
        : query.is("deleted_at", null)
      if (search) query = query.ilike("title", `%${search}%`)
      if (status && !isTrash) query = query.eq("status", status)
      if (categoryId && !isTrash) query = query.eq("category_id", categoryId)
      return query
    })(),
    supabase
      .from("articles")
      .select("id", { count: "exact", head: true })
      .eq("is_pinned", true)
      .is("deleted_at", null),
  ])

  if (categoriesError) {
    console.error("Failed to load article categories", categoriesError)
    throw new Error("Kategori artikel tidak dapat dimuat.")
  }
  if (tagsError) {
    console.error("Failed to load article tags", tagsError)
    throw new Error("Tag artikel tidak dapat dimuat.")
  }
  if (productsError) {
    console.error("Failed to load products for article form", productsError)
    throw new Error("Daftar produk tidak dapat dimuat.")
  }
  if (articleQuery.error) {
    console.error("Failed to load admin articles", articleQuery.error)
    throw new Error("Daftar artikel tidak dapat dimuat.")
  }
  if (pinnedCountError) {
    console.error("Failed to count pinned articles", pinnedCountError)
    throw new Error("Status pin artikel tidak dapat dimuat.")
  }

  const pinnedCount = pinnedArticlesCount ?? 0
  const categoryNames = new Map(
    categories.map((category) => [category.id, category.name])
  )
  const total = articleQuery.count ?? 0
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const pageParams = {
    q: search,
    status,
    category: categoryId,
    trash: isTrash,
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold">
            {isTrash ? "Arsip artikel terhapus" : "Artikel"}
          </h1>
          <p className="mt-1 text-muted-foreground">
            Kelola artikel edukasi, status publikasi, kategori, dan tag.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isTrash ? (
            <Badge variant={pinnedCount >= 2 ? "default" : "secondary"}>
              Pin Beranda: {pinnedCount}/2
            </Badge>
          ) : null}
          {staff.role === "super_admin" ? (
            <Button
              nativeButton={false}
              render={
                <Link
                  href={isTrash ? "/staffcthi/artikel" : "/staffcthi/artikel?trash=1"}
                />
              }
              variant="outline"
            >
              {isTrash ? "Kembali ke artikel" : "Arsip terhapus"}
            </Button>
          ) : null}
          {!isTrash ? (
            <Button
              nativeButton={false}
              render={<Link href="/staffcthi/kategori" />}
              variant="outline"
            >
              Kelola Kategori
            </Button>
          ) : null}
          {!isTrash ? (
            <ArticleCreateDialog
              categories={categories}
              products={products}
              tags={tags}
            />
          ) : null}
        </div>
      </header>

      {!isTrash ? (
        <form
          className="shadow-surface grid gap-3 overflow-hidden rounded-xl border border-border bg-card p-4 md:grid-cols-[1fr_12rem_12rem_auto] max-[560px]:max-w-full"
          method="get"
        >
          <input
            aria-label="Cari judul artikel"
            className="h-9 rounded-md border bg-background px-3 text-sm"
            defaultValue={search}
            name="q"
            placeholder="Cari judul..."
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
            <option value="archived">Archived</option>
          </select>
          <select
            aria-label="Filter kategori"
            className="h-9 rounded-md border bg-background px-3 text-sm"
            defaultValue={categoryId}
            name="category"
          >
            <option value="">Semua kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <Button type="submit" variant="secondary">
            Filter
          </Button>
        </form>
      ) : null}

      <div className="shadow-surface overflow-hidden rounded-xl border border-border bg-card max-[560px]:max-w-full">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Judul</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {articleQuery.data.length ? (
              articleQuery.data.map((article) => (
                <TableRow key={article.id}>
                  <TableCell className="max-w-64 font-medium whitespace-normal">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>{formatTitleCase(article.title)}</span>
                      {article.is_pinned ? (
                        <Badge variant="default">Pin Beranda</Badge>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    {isTrash ? (
                      <Badge variant="outline">Terhapus</Badge>
                    ) : (
                      <Badge
                        variant={
                          article.status === "published"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {article.status}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {article.category_id
                      ? (categoryNames.get(article.category_id) ?? "—")
                      : "—"}
                  </TableCell>
                  <TableCell className="max-w-48 truncate text-muted-foreground">
                    {article.slug}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      {isTrash ? (
                        <RestoreArticleButton articleId={article.id} />
                      ) : (
                        <>
                          <ToggleArticlePinButton
                            articleId={article.id}
                            isPinned={Boolean(article.is_pinned)}
                            pinnedCount={pinnedCount}
                          />
                          <Button
                            nativeButton={false}
                            render={
                              <Link href={`/staffcthi/artikel/${article.id}`} />
                            }
                            size="sm"
                            variant="outline"
                          >
                            Ubah
                          </Button>
                          <DeleteArticleButton articleId={article.id} />
                        </>
                      )}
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
                  {isTrash
                    ? "Tidak ada artikel terhapus."
                    : "Belum ada artikel."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground max-[760px]:items-start max-[560px]:flex-col [&>div]:max-[560px]:max-w-full [&>div]:max-[560px]:flex-wrap">
        <p>
          Menampilkan {total ? (page - 1) * pageSize + 1 : 0}–
          {Math.min(page * pageSize, total)} dari {total} artikel
        </p>
        <div className="flex gap-2">
          <Button
            nativeButton={false}
            disabled={page <= 1}
            render={
              <Link href={makePageUrl(Math.max(1, page - 1), pageParams)} />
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
                href={makePageUrl(Math.min(pageCount, page + 1), pageParams)}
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
