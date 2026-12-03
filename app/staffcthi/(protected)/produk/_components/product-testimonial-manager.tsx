"use client"

import Image from "next/image"
import { ImagePlus, Play, Trash2 } from "lucide-react"
import { useState } from "react"

import {
  removeProductTestimonialUpload,
  uploadProductTestimonialImage,
} from "@/app/staffcthi/(protected)/produk/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  MAX_PRODUCT_TESTIMONIALS,
  type ProductTestimonial,
} from "@/lib/product-testimonials"

type TestimonialDraft = {
  id: string
  type: "image" | "youtube"
  imageUrl: string | null
  videoUrl: string
  path: string | null
}

function makeDrafts(testimonials: ProductTestimonial[]): TestimonialDraft[] {
  return [...testimonials]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((testimonial) => ({
      id: testimonial.id,
      type: testimonial.video_url ? "youtube" : "image",
      imageUrl: testimonial.image_url,
      videoUrl: testimonial.video_url ?? "",
      path: null,
    }))
}

export function ProductTestimonialManager({
  initialTestimonials,
}: {
  initialTestimonials: ProductTestimonial[]
}) {
  const [rows, setRows] = useState(() => makeDrafts(initialTestimonials))
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState("")

  function addTestimonial(type: TestimonialDraft["type"]) {
    if (rows.length >= MAX_PRODUCT_TESTIMONIALS) return
    setErrorMessage("")
    setRows((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        type,
        imageUrl: null,
        videoUrl: "",
        path: null,
      },
    ])
  }

  function updateVideo(id: string, videoUrl: string) {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, videoUrl } : row))
    )
  }

  async function uploadImage(id: string, file: File) {
    setErrorMessage("")
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrorMessage("Format gambar testimoni harus JPG, PNG, atau WebP.")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Ukuran gambar testimoni maksimal 5 MB.")
      return
    }

    setUploadingId(id)
    const formData = new FormData()
    formData.set("image", file)
    try {
      const result = await uploadProductTestimonialImage(formData)
      if ("error" in result) {
        setErrorMessage(result.error ?? "Gambar testimoni gagal diunggah.")
        return
      }
      if (!result.path || !result.url) {
        setErrorMessage("Gambar testimoni gagal diunggah.")
        return
      }
      setRows((current) =>
        current.map((row) =>
          row.id === id
            ? { ...row, imageUrl: result.url, path: result.path }
            : row
        )
      )
    } catch {
      setErrorMessage("Terjadi kesalahan saat mengunggah gambar testimoni.")
    } finally {
      setUploadingId(null)
    }
  }

  async function removeTestimonial(row: TestimonialDraft) {
    setErrorMessage("")
    if (row.path) {
      setUploadingId(row.id)
      const formData = new FormData()
      formData.set("path", row.path)
      try {
        const result = await removeProductTestimonialUpload(formData)
        if ("error" in result) {
          setErrorMessage(
            result.error ?? "Gambar testimoni gagal dihapus dari penyimpanan."
          )
          setUploadingId(null)
          return
        }
      } catch {
        setErrorMessage("Gambar testimoni gagal dihapus dari penyimpanan.")
        setUploadingId(null)
        return
      }
      setUploadingId(null)
    }
    setRows((current) => current.filter((item) => item.id !== row.id))
  }

  const submittedTestimonials = rows.map((row) =>
    row.type === "image"
      ? { id: row.id, type: row.type, ...(row.path ? { path: row.path } : {}) }
      : { id: row.id, type: row.type, videoUrl: row.videoUrl }
  )

  return (
    <div className="space-y-3">
      <input
        name="testimonials"
        type="hidden"
        value={JSON.stringify(submittedTestimonials)}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={
            rows.length >= MAX_PRODUCT_TESTIMONIALS || uploadingId !== null
          }
          onClick={() => addTestimonial("image")}
          size="sm"
          type="button"
          variant="outline"
        >
          <ImagePlus aria-hidden="true" />
          Tambah gambar
        </Button>
        <Button
          disabled={
            rows.length >= MAX_PRODUCT_TESTIMONIALS || uploadingId !== null
          }
          onClick={() => addTestimonial("youtube")}
          size="sm"
          type="button"
          variant="outline"
        >
          <Play aria-hidden="true" />
          Tambah video YouTube
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Maksimal {MAX_PRODUCT_TESTIMONIALS} testimoni. Gambar JPG, PNG, atau
        WebP maksimal 5 MB.
      </p>

      {rows.map((row, index) => (
        <div
          className="flex min-w-0 items-start gap-3 rounded-lg border p-3"
          key={row.id}
        >
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-sm font-medium">
              Testimoni {index + 1} ·{" "}
              {row.type === "image" ? "Gambar" : "Video YouTube"}
            </p>
            {row.type === "image" ? (
              <>
                {row.imageUrl ? (
                  <div className="relative aspect-video max-w-sm overflow-hidden rounded-md bg-muted">
                    <Image
                      alt={`Gambar testimoni ${index + 1}`}
                      className="object-contain"
                      fill
                      sizes="(max-width: 640px) 100vw, 384px"
                      src={row.imageUrl}
                    />
                  </div>
                ) : (
                  <Input
                    accept="image/jpeg,image/png,image/webp"
                    aria-label={`Unggah gambar testimoni ${index + 1}`}
                    disabled={uploadingId !== null}
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0]
                      if (file) void uploadImage(row.id, file)
                      event.currentTarget.value = ""
                    }}
                    required
                    type="file"
                  />
                )}
              </>
            ) : (
              <Input
                aria-label={`Link video YouTube testimoni ${index + 1}`}
                disabled={uploadingId !== null}
                onChange={(event) => updateVideo(row.id, event.target.value)}
                placeholder="https://youtu.be/..."
                required
                type="url"
                value={row.videoUrl}
              />
            )}
          </div>
          <Button
            aria-label={`Hapus testimoni ${index + 1}`}
            disabled={uploadingId !== null}
            onClick={() => void removeTestimonial(row)}
            size="icon"
            type="button"
            variant="ghost"
          >
            <Trash2 aria-hidden="true" />
          </Button>
        </div>
      ))}

      {errorMessage ? (
        <p aria-live="polite" className="text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  )
}
