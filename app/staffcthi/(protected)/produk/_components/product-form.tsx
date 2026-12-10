"use client"

import Link from "next/link"
import { useActionState, useState } from "react"

import { RelationMultiSelect } from "@/app/staffcthi/(protected)/_components/relation-multi-select"
import {
  saveProduct,
  type ProductActionState,
} from "@/app/staffcthi/(protected)/produk/actions"
import { formatTitleCase } from "@/lib/title-case"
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
import {
  MAX_PRODUCT_IMAGES,
  parseProductImages,
} from "@/lib/product-images"
import type { ProductVariant } from "@/lib/product-variants"
import { ProductImageManager } from "./product-image-manager"
import { ProductTestimonialManager } from "./product-testimonial-manager"
import { ProductVariantManager } from "./product-variant-manager"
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
  variants?: ProductVariant[]
  is_pinned?: boolean
  is_preorder?: boolean
  preorder_days?: number | null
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
  const [isPinned, setIsPinned] = useState(Boolean(product?.is_pinned))
  const [isPreorder, setIsPreorder] = useState(Boolean(product?.is_preorder))
  const [priceText, setPriceText] = useState(
    product?.price !== undefined ? String(product.price) : ""
  )
  const [preorderDaysText, setPreorderDaysText] = useState(
    product?.preorder_days ? String(product.preorder_days) : ""
  )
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

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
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
            <FieldLabel htmlFor="product-images-input">
              Foto produk (maksimal {MAX_PRODUCT_IMAGES} foto)
            </FieldLabel>
            <ProductImageManager
              initialImages={
                state.images ?? parseProductImages(product?.image_url)
              }
              key={
                state.images
                  ? `saved-images-${state.images.join("|")}`
                  : `initial-images-${product?.id ?? "new"}`
              }
              productName={product?.name}
            />
          </Field>
          <ProductVariantManager
            initialVariants={state.variants ?? product?.variants ?? []}
            key={
              state.variants
                ? `saved-variants-${state.variants.map((v) => `${v.id}:${v.label}:${v.price}`).join("|")}`
                : `initial-variants-${product?.id ?? "new"}`
            }
          />
        </FieldGroup>

        <aside
          className={`space-y-5 lg:sticky lg:self-start lg:overflow-y-auto lg:pr-1 ${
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
              <FieldLabel htmlFor="price">Harga dasar (Rupiah)</FieldLabel>
              <Input
                id="price"
                inputMode="numeric"
                maxLength={14}
                name="price"
                onChange={(event) =>
                  setPriceText(event.target.value.replace(/\D/g, ""))
                }
                pattern="[0-9]*"
                placeholder="Contoh: 150000"
                required
                type="text"
                value={priceText}
              />
              <p className="text-xs text-muted-foreground">
                Dipakai jika variasi liter belum ditambahkan.
              </p>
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
            <div className="flex items-start justify-between gap-3 rounded-lg border border-border bg-muted/25 p-3">
              <button
                className="space-y-0.5 text-left"
                onClick={() => setIsPinned((prev) => !prev)}
                type="button"
              >
                <span className="block text-sm font-medium">
                  Highlight / Pin di Beranda
                </span>
                <span className="block text-xs text-muted-foreground">
                  Maksimal 2 produk yang dapat di-pin pada 1 baris produk di
                  beranda.
                </span>
              </button>
              <button
                aria-checked={isPinned}
                aria-label="Highlight / Pin di Beranda"
                className={`inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-transparent px-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  isPinned ? "bg-primary" : "bg-input"
                }`}
                id="product-is-pinned"
                onClick={() => setIsPinned((prev) => !prev)}
                role="switch"
                type="button"
              >
                <span
                  className={`pointer-events-none block size-5 rounded-full bg-background shadow-sm transition-transform ${
                    isPinned ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
              <input
                name="isPinned"
                type="hidden"
                value={isPinned ? "true" : "false"}
              />
            </div>
            <div className="space-y-3 rounded-lg border border-border bg-muted/25 p-3">
              <div className="flex items-start justify-between gap-3">
                <button
                  className="space-y-0.5 text-left"
                  onClick={() => setIsPreorder((prev) => !prev)}
                  type="button"
                >
                  <span className="block text-sm font-medium">
                    Aktifkan Pre-Order
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    Tandai produk sebagai pre-order dengan estimasi hari
                    tertentu.
                  </span>
                </button>
                <button
                  aria-checked={isPreorder}
                  aria-label="Aktifkan Pre-Order"
                  className={`inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-transparent px-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    isPreorder ? "bg-primary" : "bg-input"
                  }`}
                  id="product-is-preorder"
                  onClick={() => setIsPreorder((prev) => !prev)}
                  role="switch"
                  type="button"
                >
                  <span
                    className={`pointer-events-none block size-5 rounded-full bg-background shadow-sm transition-transform ${
                      isPreorder ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
                <input
                  name="isPreorder"
                  type="hidden"
                  value={isPreorder ? "true" : "false"}
                />
              </div>
              {isPreorder ? (
                <Field>
                  <FieldLabel htmlFor="preorderDays">
                    Estimasi Pre-Order (hari)
                  </FieldLabel>
                  <div className="flex items-center gap-2">
                    <Input
                      id="preorderDays"
                      inputMode="numeric"
                      maxLength={3}
                      name="preorderDays"
                      onChange={(event) =>
                        setPreorderDaysText(
                          event.target.value.replace(/\D/g, "")
                        )
                      }
                      placeholder="Contoh: 7"
                      required={isPreorder}
                      type="text"
                      value={preorderDaysText}
                    />
                    <span className="shrink-0 text-xs font-medium text-muted-foreground">
                      hari
                    </span>
                  </div>
                </Field>
              ) : (
                <input name="preorderDays" type="hidden" value="" />
              )}
            </div>
          </section>

          <section className="space-y-3 rounded-xl border bg-card p-4">
            <div>
              <h2 className="font-heading font-semibold">Artikel terkait</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Tampilkan bacaan pendukung pada halaman produk ini.
              </p>
            </div>
            <RelationMultiSelect
              emptyHref="/staffcthi/artikel"
              emptyLinkLabel="Artikel"
              emptyPrefix="Belum ada artikel. Buat melalui"
              items={articles.map((article) => ({
                id: article.id,
                label: formatTitleCase(article.title),
              }))}
              maxHeightClass="max-h-72"
              onClear={() => setSelectedArticles(new Set())}
              onToggle={toggleArticle}
              searchPlaceholder="Cari judul artikel..."
              selectedIds={selectedArticles}
            />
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
              ? "text-sm text-warning"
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
            render={<Link href="/staffcthi/produk" />}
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
