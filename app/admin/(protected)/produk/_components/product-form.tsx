"use client"

import Image from "next/image"
import Link from "next/link"
import { useActionState, useState } from "react"

import {
  saveProduct,
  type ProductActionState,
} from "@/app/admin/(protected)/produk/actions"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DialogClose } from "@/components/ui/dialog"
import { ProductTestimonialManager } from "./product-testimonial-manager"
import type { ProductTestimonial } from "@/lib/product-testimonials"

export type ProductFormArticle = { id: string; title: string }

export type ProductFormValue = {
  id: string
  name: string
  slug: string
  summary: string
  description: string
  image_url: string | null
  price: number
  order_url: string | null
  status: "draft" | "published"
  articleIds: string[]
  testimonials: ProductTestimonial[]
}

export function ProductForm({
  product,
  articles,
  dialogMode = false,
}: {
  product?: ProductFormValue
  articles: ProductFormArticle[]
  dialogMode?: boolean
}) {
  const [state, formAction, pending] = useActionState<
    ProductActionState,
    FormData
  >(saveProduct, {})
  const [status, setStatus] = useState(product?.status ?? "draft")
  const [selectedArticles, setSelectedArticles] = useState(
    () => new Set(product?.articleIds ?? [])
  )

  function toggleArticle(articleId: string) {
    setSelectedArticles((current) => {
      const next = new Set(current)
      if (next.has(articleId)) next.delete(articleId)
      else next.add(articleId)
      return next
    })
  }

  return (
    <form action={formAction} className="space-y-8">
      <input
        name="productId"
        type="hidden"
        value={state.productId ?? product?.id ?? ""}
      />
      <input name="status" type="hidden" value={status} />
      {[...selectedArticles].map((articleId) => (
        <input
          key={articleId}
          name="articleIds"
          type="hidden"
          value={articleId}
        />
      ))}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="name">Nama produk</FieldLabel>
            <Input
              autoFocus={!product}
              defaultValue={product?.name ?? ""}
              id="name"
              maxLength={200}
              name="name"
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="slug">Slug</FieldLabel>
            <Input
              defaultValue={product?.slug ?? ""}
              id="slug"
              maxLength={220}
              name="slug"
              placeholder="otomatis-dari-nama"
            />
            <p className="text-xs text-muted-foreground">
              Kosongkan untuk membuat slug otomatis dari nama produk.
            </p>
          </Field>
          <Field>
            <FieldLabel htmlFor="summary">Ringkasan</FieldLabel>
            <Textarea
              defaultValue={product?.summary ?? ""}
              id="summary"
              maxLength={500}
              name="summary"
              rows={3}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="description">Deskripsi produk</FieldLabel>
            <Textarea
              defaultValue={product?.description ?? ""}
              id="description"
              maxLength={10000}
              name="description"
              rows={10}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="image">Gambar produk</FieldLabel>
            <Input
              accept="image/jpeg,image/png,image/webp"
              id="image"
              name="image"
              type="file"
            />
            <p className="text-xs text-muted-foreground">
              JPG, PNG, WebP · maksimal 5 MB
            </p>
            {product?.image_url ? (
              <div className="relative mt-2 aspect-[16/9] max-w-md overflow-hidden rounded-lg bg-muted">
                <Image
                  alt={`Gambar ${product.name}`}
                  className="object-cover"
                  fill
                  sizes="(max-width: 448px) 100vw, 448px"
                  src={product.image_url}
                />
              </div>
            ) : null}
          </Field>
        </FieldGroup>

        <aside className="space-y-5">
          <section className="space-y-4 rounded-xl border bg-card p-4">
            <h2 className="font-heading font-semibold">Publikasi</h2>
            <Field>
              <FieldLabel>Status</FieldLabel>
              <Select
                onValueChange={(value) => {
                  if (value === "draft" || value === "published") {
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
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="price">Harga (Rupiah)</FieldLabel>
              <Input
                defaultValue={product?.price ?? ""}
                id="price"
                min={0}
                name="price"
                required
                step={1}
                type="number"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="orderUrl">
                URL pemesanan eksternal (opsional)
              </FieldLabel>
              <Input
                defaultValue={product?.order_url ?? ""}
                id="orderUrl"
                name="orderUrl"
                placeholder="https://..."
                type="url"
              />
            </Field>
            <p className="text-xs text-muted-foreground">
              Tombol WhatsApp menggunakan nomor perusahaan pada Profil Company.
            </p>
          </section>

          <section className="space-y-3 rounded-xl border bg-card p-4">
            <h2 className="font-heading font-semibold">Artikel terkait</h2>
            {articles.length ? (
              <div className="flex max-h-80 flex-col gap-2 overflow-y-auto">
                {articles.map((article) => (
                  <label
                    className="flex cursor-pointer items-start gap-2 rounded-md border px-2.5 py-2 text-sm"
                    key={article.id}
                  >
                    <input
                      checked={selectedArticles.has(article.id)}
                      className="mt-1"
                      onChange={() => toggleArticle(article.id)}
                      type="checkbox"
                    />
                    <span>{article.title}</span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Belum ada artikel. Buat melalui{" "}
                <Link className="underline" href="/admin/artikel">
                  Artikel
                </Link>
                .
              </p>
            )}
          </section>

          <section className="space-y-3 rounded-xl border bg-card p-4">
            <div>
              <h2 className="font-heading font-semibold">Testimoni produk</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Tambahkan bukti dari pelanggan berupa gambar atau video YouTube.
              </p>
            </div>
            <ProductTestimonialManager
              initialTestimonials={
                state.testimonials ?? product?.testimonials ?? []
              }
              key={
                state.testimonials
                  ? `saved-${state.testimonials.map((item) => item.id).join("-")}`
                  : `initial-${product?.id ?? "new"}`
              }
            />
          </section>
        </aside>
      </div>

      {state.message ? (
        <p
          aria-live="polite"
          className={
            state.success
              ? "text-sm text-amber-700"
              : "text-sm text-destructive"
          }
          role={state.success ? "status" : "alert"}
        >
          {state.message}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <Button disabled={pending} type="submit">
          {pending ? "Menyimpan..." : "Simpan produk"}
        </Button>
        {dialogMode ? (
          <DialogClose render={<Button type="button" variant="outline" />}>
            Batal
          </DialogClose>
        ) : (
          <Button
            nativeButton={false}
            render={<Link href="/admin/produk" />}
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
