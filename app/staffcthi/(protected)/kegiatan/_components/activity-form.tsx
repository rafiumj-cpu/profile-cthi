"use client"

import Link from "next/link"
import { useActionState, useState } from "react"

import {
  saveActivity,
  type ActivityActionState,
} from "@/app/staffcthi/(protected)/kegiatan/actions"
import {
  ActivityPhotoManager,
  type ActivityPhotoValue,
} from "./activity-photo-manager"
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

export type ActivityFormValue = {
  id: string
  title: string
  slug: string
  event_date: string
  location: string | null
  description: string | null
  cover_url: string | null
  video_url: string | null
  status: "draft" | "published"
  is_pinned?: boolean
  productIds: string[]
}

export type ActivityFormProduct = { id: string; name: string }

export function ActivityForm({
  activity,
  products,
  photos,
  coverPath,
  dialogMode = false,
}: {
  activity?: ActivityFormValue
  products: ActivityFormProduct[]
  photos: ActivityPhotoValue[]
  coverPath: string
  dialogMode?: boolean
}) {
  const [state, formAction, pending] = useActionState<
    ActivityActionState,
    FormData
  >(saveActivity, {})
  const [status, setStatus] = useState(activity?.status ?? "draft")
  const [isPinned, setIsPinned] = useState(Boolean(activity?.is_pinned))
  const [selectedCoverPath, setSelectedCoverPath] = useState(coverPath)
  const [selectedProducts, setSelectedProducts] = useState(
    () =>
      new Set(
        (activity?.productIds ?? []).filter((id) =>
          products.some((product) => product.id === id)
        )
      )
  )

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
      <input name="activityId" type="hidden" value={activity?.id ?? ""} />
      <input name="status" type="hidden" value={status} />
      {[...selectedProducts].map((productId) => (
        <input
          key={productId}
          name="productIds"
          type="hidden"
          value={productId}
        />
      ))}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="title">Judul kegiatan</FieldLabel>
              <Input
                autoFocus={!activity}
                defaultValue={activity?.title ?? ""}
                id="title"
                maxLength={200}
                name="title"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="slug">Slug</FieldLabel>
              <Input
                defaultValue={activity?.slug ?? ""}
                id="slug"
                name="slug"
                placeholder="otomatis-dari-judul"
              />
              <p className="text-xs text-muted-foreground">
                Isi slug sendiri atau kosongkan agar dibuat dari judul.
              </p>
            </Field>
            <Field>
              <FieldLabel htmlFor="eventDate">Tanggal kegiatan</FieldLabel>
              <Input
                defaultValue={activity?.event_date ?? ""}
                id="eventDate"
                name="eventDate"
                required
                type="date"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="location">Lokasi</FieldLabel>
              <Input
                defaultValue={activity?.location ?? ""}
                id="location"
                maxLength={200}
                name="location"
                placeholder="Lokasi kegiatan"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="description">Deskripsi</FieldLabel>
              <Textarea
                defaultValue={activity?.description ?? ""}
                id="description"
                maxLength={10000}
                name="description"
                rows={8}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="videoUrl">Link video YouTube</FieldLabel>
              <Input
                defaultValue={activity?.video_url ?? ""}
                id="videoUrl"
                name="videoUrl"
                placeholder="https://youtu.be/..."
                type="url"
              />
            </Field>
          </FieldGroup>
        </div>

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
                  <SelectItem disabled={!selectedCoverPath} value="published">
                    Published
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Foto sampul wajib dipilih sebelum kegiatan diterbitkan.
              </p>
            </Field>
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
                  Maksimal 2 kegiatan yang dapat di-pin di halaman beranda.
                </span>
              </button>
              <button
                aria-checked={isPinned}
                aria-label="Highlight / Pin di Beranda"
                className={`inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-transparent px-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  isPinned ? "bg-primary" : "bg-input"
                }`}
                id="activity-is-pinned"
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
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Produk terkait</legend>
              {products.length ? (
                <div className="flex max-h-52 flex-col gap-2 overflow-y-auto">
                  {products.map((product) => (
                    <label
                      className="flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 text-sm"
                      key={product.id}
                    >
                      <input
                        checked={selectedProducts.has(product.id)}
                        onChange={() => toggleProduct(product.id)}
                        type="checkbox"
                      />
                      {product.name}
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Belum ada produk. Tambahkan melalui{" "}
                  <Link className="underline" href="/staffcthi/produk">
                    Katalog Produk
                  </Link>
                  .
                </p>
              )}
            </fieldset>
          </section>
          <section className="space-y-3 rounded-xl border bg-card p-4">
            <h2 className="font-heading font-semibold">Foto kegiatan</h2>
            <ActivityPhotoManager
              initialCoverPath={selectedCoverPath}
              initialPhotos={photos}
              onCoverPathChange={setSelectedCoverPath}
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
          {pending ? "Menyimpan..." : "Simpan kegiatan"}
        </Button>
        {dialogMode ? (
          <DialogClose render={<Button type="button" variant="outline" />}>
            Batal
          </DialogClose>
        ) : (
          <Button
            nativeButton={false}
            render={<Link href="/staffcthi/kegiatan" />}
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
