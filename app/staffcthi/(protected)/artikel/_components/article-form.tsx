"use client"

import Link from "next/link"
import { useActionState, useState } from "react"

import { Check } from "lucide-react"

import { RelationMultiSelect } from "@/app/staffcthi/(protected)/_components/relation-multi-select"
import {
  saveArticle,
  type ArticleActionState,
} from "@/app/staffcthi/(protected)/artikel/actions"
import {
  ArticleEditor,
  type ArticleEditorContent,
} from "./article-editor"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { DialogClose } from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type ArticleFormCategory = { id: string; name: string }
export type ArticleFormTag = { id: string; name: string }
export type ArticleFormProduct = { id: string; name: string }

export type ArticleFormValue = {
  id: string
  title: string
  slug: string
  excerpt: string
  content: ArticleEditorContent
  cover_url: string | null
  category_id: string | null
  status: "draft" | "published" | "archived"
  is_pinned?: boolean
  published_at: string | null
  meta_title: string
  meta_description: string
  tagIds: string[]
  productIds: string[]
}

const emptyDocument: ArticleEditorContent = {
  type: "doc",
  content: [{ type: "paragraph" }],
}

export function ArticleForm({
  article,
  categories,
  tags,
  products,
  dialogMode = false,
}: {
  article?: ArticleFormValue
  categories: ArticleFormCategory[]
  tags: ArticleFormTag[]
  products: ArticleFormProduct[]
  dialogMode?: boolean
}) {
  const [state, formAction, pending] = useActionState<
    ArticleActionState,
    FormData
  >(saveArticle, {})
  const [content, setContent] = useState<ArticleEditorContent>(
    article?.content ?? emptyDocument
  )
  const [categoryId, setCategoryId] = useState(article?.category_id ?? "")
  const [status, setStatus] = useState(article?.status ?? "draft")
  const [isPinned, setIsPinned] = useState(Boolean(article?.is_pinned))
  const [selectedTags, setSelectedTags] = useState(
    () => new Set(article?.tagIds ?? [])
  )
  const [selectedProducts, setSelectedProducts] = useState(
    () => new Set(article?.productIds ?? [])
  )

  function toggleTag(tagId: string) {
    setSelectedTags((current) => {
      const next = new Set(current)
      if (next.has(tagId)) {
        next.delete(tagId)
      } else {
        next.add(tagId)
      }
      return next
    })
  }

  function toggleProduct(productId: string) {
    setSelectedProducts((current) => {
      const next = new Set(current)
      if (next.has(productId)) {
        next.delete(productId)
      } else {
        next.add(productId)
      }
      return next
    })
  }

  return (
    <form action={formAction} className="space-y-8">
      <input name="articleId" type="hidden" value={article?.id ?? ""} />
      <input name="content" type="hidden" value={JSON.stringify(content)} />
      {[...selectedTags].map((tagId) => (
        <input key={tagId} name="tagIds" type="hidden" value={tagId} />
      ))}
      {[...selectedProducts].map((productId) => (
        <input
          key={productId}
          name="productIds"
          type="hidden"
          value={productId}
        />
      ))}

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="space-y-6">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="title">Judul</FieldLabel>
              <Input
                autoFocus={!article}
                defaultValue={article?.title ?? ""}
                id="title"
                maxLength={200}
                name="title"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="slug">Slug</FieldLabel>
              <Input
                defaultValue={article?.slug ?? ""}
                id="slug"
                name="slug"
                placeholder="otomatis-dari-judul"
              />
              <p className="text-xs text-muted-foreground">
                Isi slug yang ingin dipakai, atau kosongkan agar dibuat dari
                judul.
              </p>
            </Field>
            <Field>
              <FieldLabel htmlFor="excerpt">Ringkasan</FieldLabel>
              <Textarea
                defaultValue={article?.excerpt ?? ""}
                id="excerpt"
                maxLength={500}
                name="excerpt"
                rows={3}
              />
            </Field>
          </FieldGroup>

          <Field>
            <FieldLabel>Konten artikel</FieldLabel>
            <ArticleEditor
              initialContent={article?.content ?? emptyDocument}
              onChange={setContent}
            />
          </Field>
        </div>

        <aside
          className={`space-y-6 lg:sticky lg:self-start lg:overflow-y-auto lg:pr-1 ${
            dialogMode
              ? "lg:top-0 lg:max-h-[calc(100dvh-8rem)]"
              : "lg:top-20 lg:max-h-[calc(100dvh-6rem)]"
          }`}
        >
          <section className="space-y-4 rounded-xl border bg-card p-4">
            <h2 className="font-heading font-semibold">Publikasi</h2>
            <Field>
              <FieldLabel>Status</FieldLabel>
              <Select
                onValueChange={(value) => {
                  if (
                    value === "draft" ||
                    value === "published" ||
                    value === "archived"
                  ) {
                    setStatus(value)
                  }
                }}
                value={status}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
              <input name="status" type="hidden" value={status} />
            </Field>
            <div className="flex items-start justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3">
              <div className="space-y-0.5">
                <label
                  className="cursor-pointer text-sm font-medium"
                  htmlFor="article-is-pinned"
                >
                  Highlight / Pin di Beranda
                </label>
                <p className="text-xs text-muted-foreground">
                  Maksimal 2 artikel yang dapat di-pin di halaman beranda.
                </p>
              </div>
              <Switch
                checked={isPinned}
                id="article-is-pinned"
                onCheckedChange={setIsPinned}
              />
              <input
                name="isPinned"
                type="hidden"
                value={isPinned ? "true" : "false"}
              />
            </div>
            <Field>
              <FieldLabel htmlFor="categoryId">Kategori</FieldLabel>
              <Select
                onValueChange={(value) =>
                  setCategoryId(value === "none" ? "" : (value ?? ""))
                }
                value={categoryId || "none"}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Tanpa kategori</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <input name="categoryId" type="hidden" value={categoryId} />
            </Field>
            <Field>
              <FieldLabel htmlFor="cover">Gambar cover</FieldLabel>
              <Input
                accept="image/jpeg,image/png,image/webp"
                id="cover"
                name="cover"
                type="file"
              />
              <p className="text-xs text-muted-foreground">
                JPG, PNG, WebP · maksimal 5 MB
              </p>
            </Field>
            {article?.cover_url ? (
              <p className="text-xs break-all text-muted-foreground">
                Cover saat ini akan dipakai jika tidak memilih gambar baru.
              </p>
            ) : null}
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Tag</legend>
              {tags.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => {
                    const checked = selectedTags.has(tag.id)
                    return (
                      <label
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors select-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${
                          checked
                            ? "border-primary/45 bg-primary/10 text-primary"
                            : "border-border bg-background/60 text-muted-foreground hover:border-primary/30 hover:text-foreground"
                        }`}
                        key={tag.id}
                      >
                        <input
                          checked={checked}
                          className="sr-only"
                          onChange={() => toggleTag(tag.id)}
                          type="checkbox"
                        />
                        {checked ? (
                          <Check aria-hidden="true" className="size-3" />
                        ) : null}
                        <span>#{tag.name}</span>
                      </label>
                    )
                  })}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Buat tag terlebih dahulu di{" "}
                  <Link className="underline" href="/staffcthi/kategori">
                    Kategori &amp; Tag
                  </Link>
                  .
                </p>
              )}
            </fieldset>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Produk terkait</legend>
              <RelationMultiSelect
                emptyHref="/staffcthi/produk"
                emptyLinkLabel="Katalog Produk"
                emptyPrefix="Belum ada produk. Tambahkan melalui"
                items={products.map((product) => ({
                  id: product.id,
                  label: product.name,
                }))}
                maxHeightClass="max-h-56"
                onClear={() => setSelectedProducts(new Set())}
                onToggle={toggleProduct}
                searchPlaceholder="Cari nama produk..."
                selectedIds={selectedProducts}
              />
            </fieldset>
          </section>

          <section className="space-y-4 rounded-xl border bg-card p-4">
            <h2 className="font-heading font-semibold">SEO</h2>
            <Field>
              <FieldLabel htmlFor="metaTitle">Meta title</FieldLabel>
              <Input
                defaultValue={article?.meta_title ?? ""}
                id="metaTitle"
                maxLength={200}
                name="metaTitle"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="metaDescription">
                Meta description
              </FieldLabel>
              <Textarea
                defaultValue={article?.meta_description ?? ""}
                id="metaDescription"
                maxLength={320}
                name="metaDescription"
                rows={4}
              />
            </Field>
          </section>
        </aside>
      </section>

      {state.message ? (
        <p aria-live="polite" className="text-sm text-destructive" role="alert">
          {state.message}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <Button disabled={pending} type="submit">
          {pending ? "Menyimpan..." : "Simpan artikel"}
        </Button>
        {dialogMode ? (
          <DialogClose render={<Button type="button" variant="outline" />}>
            Batal
          </DialogClose>
        ) : (
          <Button
            nativeButton={false}
            render={<Link href="/staffcthi/artikel" />}
            type="button"
            variant="outline"
          >
            Batal
          </Button>
        )}
      </div>
    </form>
  )
}
