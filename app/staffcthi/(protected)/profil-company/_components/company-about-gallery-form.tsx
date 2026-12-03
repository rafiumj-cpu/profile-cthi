"use client"

import Image from "next/image"
import { useRef, useState } from "react"
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from "lucide-react"

import {
  removeCompanyAboutPhoto,
  reorderCompanyAboutPhotos,
  uploadCompanyAboutPhoto,
} from "@/app/staffcthi/(protected)/profil-company/actions"
import { MAX_COMPANY_ABOUT_GALLERY_IMAGES } from "@/lib/company-gallery"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"]
const maxImageSize = 5 * 1024 * 1024

export function CompanyAboutGalleryForm({
  initialGallery,
}: {
  initialGallery: string[]
}) {
  const [gallery, setGallery] = useState(initialGallery)
  const [uploading, setUploading] = useState(false)
  const [savingOrder, setSavingOrder] = useState(false)
  const [removingUrl, setRemovingUrl] = useState<string | null>(null)
  const [notice, setNotice] = useState("")
  const [noticeError, setNoticeError] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const busy = uploading || savingOrder || removingUrl !== null

  function showNotice(message: string, isError = false) {
    setNotice(message)
    setNoticeError(isError)
  }

  async function addPhotos(files: File[]) {
    if (!files.length) return

    setUploading(true)
    setNotice("")
    let remainingSlots = MAX_COMPANY_ABOUT_GALLERY_IMAGES - gallery.length
    let uploadedCount = 0
    const errors: string[] = []

    for (const file of files) {
      if (remainingSlots <= 0) {
        errors.push(
          `Batas ${MAX_COMPANY_ABOUT_GALLERY_IMAGES} foto tercapai; file berikutnya tidak diproses.`
        )
        break
      }
      if (!allowedImageTypes.includes(file.type) || file.size > maxImageSize) {
        errors.push(`${file.name}: gunakan JPG, PNG, atau WebP maksimal 5 MB.`)
        continue
      }

      const formData = new FormData()
      formData.set("photo", file)
      try {
        const result = await uploadCompanyAboutPhoto(formData)
        if (result.error || !result.gallery) {
          errors.push(
            `${file.name}: ${result.error ?? "Gagal mengunggah foto."}`
          )
          continue
        }
        setGallery(result.gallery)
        uploadedCount += 1
        remainingSlots -= 1
      } catch {
        errors.push(`${file.name}: terjadi kesalahan saat mengunggah foto.`)
      }
    }

    if (inputRef.current) inputRef.current.value = ""
    setUploading(false)
    showNotice(
      [
        uploadedCount ? `${uploadedCount} foto berhasil ditambahkan.` : "",
        ...errors,
      ]
        .filter(Boolean)
        .join(" "),
      errors.length > 0
    )
  }

  async function removePhoto(url: string) {
    setRemovingUrl(url)
    setNotice("")
    const formData = new FormData()
    formData.set("url", url)

    try {
      const result = await removeCompanyAboutPhoto(formData)
      if (result.error || !result.gallery) {
        showNotice(result.error ?? "Foto tidak dapat dihapus.", true)
      } else {
        setGallery(result.gallery)
        showNotice(result.message ?? "Foto berhasil dihapus.")
      }
    } catch {
      showNotice("Terjadi kesalahan saat menghapus foto.", true)
    }
    setRemovingUrl(null)
  }

  async function movePhoto(index: number, direction: -1 | 1) {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= gallery.length) return

    const nextGallery = [...gallery]
    ;[nextGallery[index], nextGallery[targetIndex]] = [
      nextGallery[targetIndex]!,
      nextGallery[index]!,
    ]

    setSavingOrder(true)
    setNotice("")
    const formData = new FormData()
    formData.set("gallery", JSON.stringify(nextGallery))

    try {
      const result = await reorderCompanyAboutPhotos(formData)
      if (result.error || !result.gallery) {
        showNotice(result.error ?? "Urutan foto tidak dapat disimpan.", true)
      } else {
        setGallery(result.gallery)
        showNotice("Urutan foto berhasil diperbarui.")
      }
    } catch {
      showNotice("Terjadi kesalahan saat mengatur urutan foto.", true)
    }
    setSavingOrder(false)
  }

  return (
    <section className="space-y-5 rounded-xl border bg-card p-6">
      <div>
        <h2 className="font-heading text-lg font-semibold">Foto slideshow</h2>
        <p className="text-sm text-muted-foreground">
          Tambahkan sampai {MAX_COMPANY_ABOUT_GALLERY_IMAGES} foto. Foto
          tersimpan otomatis saat diunggah atau diatur ulang. Format JPG, PNG,
          atau WebP, maksimal 5 MB per foto.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={busy || gallery.length >= MAX_COMPANY_ABOUT_GALLERY_IMAGES}
          multiple
          onChange={(event) => {
            const files = Array.from(event.currentTarget.files ?? [])
            event.currentTarget.value = ""
            void addPhotos(files)
          }}
          ref={inputRef}
          type="file"
        />
        <Button
          disabled={busy || gallery.length >= MAX_COMPANY_ABOUT_GALLERY_IMAGES}
          onClick={() => inputRef.current?.click()}
          type="button"
          variant="outline"
        >
          <ImagePlus aria-hidden="true" />
          {uploading ? "Mengunggah..." : "Tambah foto"}
        </Button>
        <span className="text-sm text-muted-foreground">
          {gallery.length} dari {MAX_COMPANY_ABOUT_GALLERY_IMAGES} foto
        </span>
      </div>

      {notice ? (
        <p
          aria-live="polite"
          className={
            noticeError
              ? "text-sm font-medium text-destructive"
              : "text-sm font-medium text-primary"
          }
          role={noticeError ? "alert" : "status"}
        >
          {notice}
        </p>
      ) : null}

      {gallery.length ? (
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.map((url, index) => (
            <li
              className="overflow-hidden rounded-xl border bg-background"
              key={url}
            >
              <div className="relative aspect-[4/3] bg-muted">
                <Image
                  alt={`Foto slideshow ${index + 1}`}
                  className="object-cover"
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  src={url}
                  unoptimized
                />
              </div>
              <div className="flex items-center justify-between gap-2 p-3">
                <span className="text-sm font-medium">Foto {index + 1}</span>
                <div className="flex items-center gap-1">
                  <Button
                    aria-label={`Pindahkan foto ${index + 1} ke atas`}
                    disabled={busy || index === 0}
                    onClick={() => void movePhoto(index, -1)}
                    size="icon-sm"
                    type="button"
                    variant="ghost"
                  >
                    <ArrowUp aria-hidden="true" />
                  </Button>
                  <Button
                    aria-label={`Pindahkan foto ${index + 1} ke bawah`}
                    disabled={busy || index === gallery.length - 1}
                    onClick={() => void movePhoto(index, 1)}
                    size="icon-sm"
                    type="button"
                    variant="ghost"
                  >
                    <ArrowDown aria-hidden="true" />
                  </Button>
                  <Button
                    aria-label={`Hapus foto ${index + 1}`}
                    disabled={busy}
                    onClick={() => void removePhoto(url)}
                    size="icon-sm"
                    type="button"
                    variant="destructive"
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
          Belum ada foto. Tambahkan foto untuk mengganti tampilan Growing with
          Nature di halaman utama.
        </p>
      )}
    </section>
  )
}
