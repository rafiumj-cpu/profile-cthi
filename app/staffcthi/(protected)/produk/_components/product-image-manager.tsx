"use client"

import Image from "next/image"
import {
  ArrowLeft,
  ArrowRight,
  GripVertical,
  ImagePlus,
  Star,
  Trash2,
} from "lucide-react"
import { useRef, useState } from "react"

import {
  removeProductImageUpload,
  uploadProductImage,
} from "@/app/staffcthi/(protected)/produk/actions"
import { Button } from "@/components/ui/button"
import { MAX_PRODUCT_IMAGES } from "@/lib/product-images"

type ProductImageDraft = {
  id: string
  url: string
  path: string | null
}

function makeInitialDrafts(initialImages: string[]): ProductImageDraft[] {
  return initialImages.slice(0, MAX_PRODUCT_IMAGES).map((url) => ({
    id: crypto.randomUUID(),
    url,
    path: null,
  }))
}

export function ProductImageManager({
  initialImages,
  productName,
}: {
  initialImages: string[]
  productName?: string
}) {
  const [images, setImages] = useState<ProductImageDraft[]>(() =>
    makeInitialDrafts(initialImages)
  )
  const [uploading, setUploading] = useState(false)
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const remainingSlots = MAX_PRODUCT_IMAGES - images.length

  async function handleFileSelection(files: FileList | null) {
    if (!files?.length) return
    setErrorMessage("")

    const selected = Array.from(files)
    if (selected.length > remainingSlots) {
      setErrorMessage(
        `Maksimal ${MAX_PRODUCT_IMAGES} foto produk. Sisa slot saat ini ${remainingSlots} foto.`
      )
    }

    const toUpload = selected.slice(0, remainingSlots)
    if (!toUpload.length) return

    setUploading(true)
    const errors: string[] = []

    try {
      for (const file of toUpload) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          errors.push(`${file.name}: format harus JPG, PNG, atau WebP.`)
          continue
        }
        if (file.size > 5 * 1024 * 1024) {
          errors.push(`${file.name}: ukuran maksimal 5 MB.`)
          continue
        }

        const formData = new FormData()
        formData.set("image", file)
        const result = await uploadProductImage(formData)
        if ("error" in result) {
          errors.push(result.error ?? `${file.name}: gagal diunggah.`)
          continue
        }
        if (!result.path || !result.url) {
          errors.push(`${file.name}: gagal diunggah.`)
          continue
        }

        setImages((current) => {
          if (current.length >= MAX_PRODUCT_IMAGES) return current
          return [
            ...current,
            {
              id: crypto.randomUUID(),
              url: result.url,
              path: result.path,
            },
          ]
        })
      }
    } catch {
      errors.push("Terjadi kesalahan saat mengunggah foto produk.")
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
      if (errors.length) {
        setErrorMessage(errors[0]!)
      }
    }
  }

  async function removeImage(image: ProductImageDraft) {
    setErrorMessage("")
    if (image.path) {
      setRemovingId(image.id)
      const formData = new FormData()
      formData.set("path", image.path)
      try {
        const result = await removeProductImageUpload(formData)
        if ("error" in result) {
          setErrorMessage(
            result.error ?? "Foto produk gagal dihapus dari penyimpanan."
          )
          setRemovingId(null)
          return
        }
      } catch {
        setErrorMessage("Terjadi kesalahan saat menghapus foto produk.")
        setRemovingId(null)
        return
      }
      setRemovingId(null)
    }

    setImages((current) => current.filter((item) => item.id !== image.id))
  }

  function moveImage(index: number, direction: -1 | 1) {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= images.length) return
    setImages((current) => {
      const next = [...current]
      const [moved] = next.splice(index, 1)
      if (!moved) return current
      next.splice(targetIndex, 0, moved)
      return next
    })
  }

  function makePrimary(index: number) {
    if (index <= 0 || index >= images.length) return
    setImages((current) => {
      const next = [...current]
      const [picked] = next.splice(index, 1)
      if (!picked) return current
      next.unshift(picked)
      return next
    })
  }

  function reorderImage(fromIndex: number, toIndex: number) {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= images.length ||
      toIndex >= images.length
    ) {
      return
    }
    setImages((current) => {
      const next = [...current]
      const [moved] = next.splice(fromIndex, 1)
      if (!moved) return current
      next.splice(toIndex, 0, moved)
      return next
    })
  }

  const serializedValue = JSON.stringify(
    images.map(({ id, url, path }) => ({
      id,
      ...(path ? { path } : { url }),
    }))
  )

  return (
    <div className="space-y-3">
      <input name="images" type="hidden" value={serializedValue} />
      <input
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        disabled={uploading || remainingSlots <= 0}
        id="product-images-input"
        multiple
        onChange={(event) => void handleFileSelection(event.target.files)}
        ref={fileInputRef}
        type="file"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <p className="text-xs text-muted-foreground">
            JPG, PNG, WebP · maksimal 5 MB per foto · maksimal{" "}
            {MAX_PRODUCT_IMAGES} foto. Seret foto ke posisi pertama untuk
            menjadikannya foto utama.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
            {images.length} / {MAX_PRODUCT_IMAGES} foto
          </span>
          <Button
            disabled={uploading || remainingSlots <= 0}
            onClick={() => fileInputRef.current?.click()}
            size="sm"
            type="button"
            variant="outline"
          >
            <ImagePlus aria-hidden="true" className="size-4" />
            {uploading ? "Mengunggah..." : "Tambah foto"}
          </Button>
        </div>
      </div>

      {errorMessage ? (
        <p className="text-xs font-medium text-destructive" role="alert">
          {errorMessage}
        </p>
      ) : null}

      {images.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((image, index) => {
            const isPrimary = index === 0
            const isBusy = removingId === image.id
            const isDragging = draggedIndex === index
            const isDragTarget =
              dragOverIndex === index &&
              draggedIndex !== null &&
              draggedIndex !== index
            return (
              <div
                className={`group relative flex cursor-grab flex-col overflow-hidden rounded-xl border bg-card transition active:cursor-grabbing ${
                  isDragTarget
                    ? "border-primary ring-2 ring-primary/40"
                    : "border-border"
                } ${isDragging ? "opacity-55" : ""}`}
                draggable={!isBusy}
                key={image.id}
                onDragEnd={() => {
                  setDraggedIndex(null)
                  setDragOverIndex(null)
                }}
                onDragLeave={() => {
                  setDragOverIndex((current) =>
                    current === index ? null : current
                  )
                }}
                onDragOver={(event) => {
                  event.preventDefault()
                  if (draggedIndex !== null && draggedIndex !== index) {
                    event.dataTransfer.dropEffect = "move"
                    setDragOverIndex(index)
                  }
                }}
                onDragStart={(event) => {
                  setDraggedIndex(index)
                  event.dataTransfer.effectAllowed = "move"
                  event.dataTransfer.setData("text/plain", String(index))
                }}
                onDrop={(event) => {
                  event.preventDefault()
                  const sourceIndex =
                    draggedIndex ??
                    Number.parseInt(
                      event.dataTransfer.getData("text/plain"),
                      10
                    )
                  if (Number.isInteger(sourceIndex)) {
                    reorderImage(sourceIndex, index)
                  }
                  setDraggedIndex(null)
                  setDragOverIndex(null)
                }}
              >
                <div className="relative aspect-[4/3] bg-muted">
                  <Image
                    alt={`${productName || "Produk"} - foto ${index + 1}`}
                    className="pointer-events-none object-cover select-none"
                    fill
                    sizes="(max-width: 640px) 50vw, 220px"
                    src={image.url}
                  />
                  {isPrimary ? (
                    <span className="absolute top-2 left-2 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground shadow-xs">
                      Foto utama
                    </span>
                  ) : null}
                  <span
                    aria-hidden="true"
                    className="absolute top-2 right-2 grid size-6 place-items-center rounded-md bg-surface/85 text-text shadow-xs backdrop-blur-xs"
                    title="Seret untuk mengubah urutan"
                  >
                    <GripVertical className="size-3.5" />
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1 border-t border-border bg-card px-2 py-1.5">
                  <div className="flex items-center gap-1">
                    <Button
                      aria-label={`Geser foto ${index + 1} ke kiri`}
                      disabled={index === 0 || isBusy}
                      onClick={() => moveImage(index, -1)}
                      size="icon-xs"
                      type="button"
                      variant="ghost"
                    >
                      <ArrowLeft aria-hidden="true" className="size-3.5" />
                    </Button>
                    <Button
                      aria-label={`Geser foto ${index + 1} ke kanan`}
                      disabled={index === images.length - 1 || isBusy}
                      onClick={() => moveImage(index, 1)}
                      size="icon-xs"
                      type="button"
                      variant="ghost"
                    >
                      <ArrowRight aria-hidden="true" className="size-3.5" />
                    </Button>
                    {!isPrimary ? (
                      <Button
                        aria-label={`Jadikan foto ${index + 1} sebagai foto utama`}
                        disabled={isBusy}
                        onClick={() => makePrimary(index)}
                        size="xs"
                        type="button"
                        variant="ghost"
                      >
                        <Star aria-hidden="true" className="size-3" />
                        Utama
                      </Button>
                    ) : null}
                  </div>
                  <Button
                    aria-label={`Hapus foto ${index + 1}`}
                    disabled={isBusy}
                    onClick={() => void removeImage(image)}
                    size="icon-xs"
                    type="button"
                    variant="ghost"
                  >
                    <Trash2
                      aria-hidden="true"
                      className="size-3.5 text-destructive"
                    />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <button
          className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          type="button"
        >
          <ImagePlus aria-hidden="true" className="size-6 text-primary" />
          <span>Klik untuk mengunggah hingga {MAX_PRODUCT_IMAGES} foto produk</span>
        </button>
      )}
    </div>
  )
}
