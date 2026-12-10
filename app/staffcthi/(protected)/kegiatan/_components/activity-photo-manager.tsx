"use client"

import Image from "next/image"
import { useRef, useState } from "react"
import { ArrowDown, ArrowUp, Check, ImagePlus, Star, Trash2 } from "lucide-react"

import {
  removeActivityUpload,
  uploadActivityPhoto,
} from "@/app/staffcthi/(protected)/kegiatan/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export type ActivityPhotoValue = {
  path: string
  url: string
  caption: string
  sort_order: number
  uploaded?: boolean
}

type PhotoUploadError = { name: string; message: string; id: string }

export function ActivityPhotoManager({
  initialPhotos,
  initialCoverPath,
  onCoverPathChange,
}: {
  initialPhotos: ActivityPhotoValue[]
  initialCoverPath: string
  onCoverPathChange: (path: string) => void
}) {
  const [photos, setPhotos] = useState(initialPhotos)
  const [coverPath, setCoverPath] = useState(initialCoverPath)
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [errors, setErrors] = useState<PhotoUploadError[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const coverPathRef = useRef(initialCoverPath)

  function chooseCover(path: string) {
    coverPathRef.current = path
    setCoverPath(path)
    onCoverPathChange(path)
  }

  function updatePhotos(next: ActivityPhotoValue[]) {
    setPhotos(next.map((photo, index) => ({ ...photo, sort_order: index })))
  }

  async function addFiles(files: FileList | File[]) {
    const list = Array.from(files)
    if (!list.length) return

    setErrors([])
    let remaining = 30 - photos.length
    const nextErrors: PhotoUploadError[] = []
    setUploading(true)

    for (const file of list) {
      if (remaining <= 0) {
        nextErrors.push({
          id: crypto.randomUUID(),
          name: file.name,
          message: "Sudah mencapai batas 30 foto.",
        })
        continue
      }
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 5 * 1024 * 1024
      ) {
        nextErrors.push({
          id: crypto.randomUUID(),
          name: file.name,
          message: "Format harus JPG, PNG, atau WebP, maksimal 5 MB.",
        })
        continue
      }

      const formData = new FormData()
      formData.set("photo", file)
      try {
        const result = await uploadActivityPhoto(formData)
        const uploadedPath = result.path
        const uploadedUrl = result.url
        if (result.error || !uploadedPath || !uploadedUrl) {
          nextErrors.push({
            id: crypto.randomUUID(),
            name: file.name,
            message: result.error ?? "Foto gagal diunggah.",
          })
          continue
        }
        setPhotos((current) => {
          const next = [
            ...current,
            {
              path: uploadedPath,
              url: uploadedUrl,
              caption: "",
              sort_order: current.length,
              uploaded: true,
            },
          ]
          return next.map((photo, index) => ({ ...photo, sort_order: index }))
        })
        if (!coverPathRef.current) chooseCover(uploadedPath)
        remaining -= 1
      } catch {
        nextErrors.push({
          id: crypto.randomUUID(),
          name: file.name,
          message: "Terjadi kesalahan saat mengunggah foto.",
        })
      }
    }

    setErrors(nextErrors)
    setUploading(false)
  }

  async function removePhoto(index: number) {
    const photo = photos[index]
    if (!photo) return
    if (photo.uploaded) {
      const formData = new FormData()
      formData.set("path", photo.path)
      const result = await removeActivityUpload(formData)
      if (result.error) {
        const message = result.error
        setErrors((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            name: photo.path.split("/").pop() ?? "Foto",
            message,
          },
        ])
        return
      }
    }
    const next = photos.filter((_, photoIndex) => photoIndex !== index)
    updatePhotos(next)
    if (coverPath === photo.path) chooseCover(next[0]?.path ?? "")
  }

  function movePhoto(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= photos.length) return
    const next = [...photos]
    ;[next[index], next[target]] = [next[target]!, next[index]!]
    updatePhotos(next)
  }

  const serializablePhotos = photos.map(({ path, caption, sort_order }) => ({
    path,
    caption,
    sort_order,
  }))

  return (
    <section className="space-y-4">
      <input
        name="photos"
        type="hidden"
        value={JSON.stringify(serializablePhotos)}
      />
      <input name="coverPath" type="hidden" value={coverPath} />
      <div
        className={`flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
          dragging ? "border-primary bg-primary/5" : "border-border bg-muted/30"
        }`}
        onClick={() => inputRef.current?.click()}
        onDragEnter={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={(event) => {
          event.preventDefault()
          if (
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            setDragging(false)
          }
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          void addFiles(event.dataTransfer.files)
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            inputRef.current?.click()
          }
        }}
        role="button"
        tabIndex={0}
      >
        <ImagePlus className="mb-3 size-8 text-muted-foreground" />
        <p className="font-medium">
          Seret foto ke sini atau pilih dari perangkat
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Maksimal 30 foto · JPG, PNG, WebP · 5 MB per foto
        </p>
        <input
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={uploading}
          multiple
          onChange={(event) => {
            if (event.currentTarget.files)
              void addFiles(event.currentTarget.files)
            event.currentTarget.value = ""
          }}
          onClick={(event) => event.stopPropagation()}
          ref={inputRef}
          type="file"
        />
      </div>

      {uploading ? (
        <p aria-live="polite" className="text-sm text-muted-foreground">
          Mengunggah foto satu per satu...
        </p>
      ) : null}
      {errors.length ? (
        <ul aria-live="polite" className="space-y-1 text-sm text-destructive">
          {errors.map((error) => (
            <li key={error.id}>
              <span className="font-medium">{error.name}:</span> {error.message}
            </li>
          ))}
        </ul>
      ) : null}

      {photos.length ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {photos.length} dari 30 foto. Pilih sampul dan atur urutan tampil.
          </p>
          {photos.map((photo, index) => {
            const isCover = coverPath === photo.path
            return (
              <div
                className={`space-y-2.5 rounded-xl border p-3 transition-colors ${
                  isCover
                    ? "border-primary/50 bg-primary/5"
                    : "border-border bg-card"
                }`}
                key={photo.path}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image
                      alt={photo.caption || `Foto kegiatan ${index + 1}`}
                      className="object-cover"
                      fill
                      sizes="96px"
                      src={photo.url}
                    />
                    {isCover ? (
                      <span className="absolute top-1 left-1 rounded bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground shadow-xs">
                        Sampul
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      aria-label={`Pindahkan foto ${index + 1} ke atas`}
                      disabled={index === 0}
                      onClick={() => movePhoto(index, -1)}
                      size="icon-sm"
                      type="button"
                      variant="ghost"
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      aria-label={`Pindahkan foto ${index + 1} ke bawah`}
                      disabled={index === photos.length - 1}
                      onClick={() => movePhoto(index, 1)}
                      size="icon-sm"
                      type="button"
                      variant="ghost"
                    >
                      <ArrowDown />
                    </Button>
                    <Button
                      aria-label={`Hapus foto ${index + 1}`}
                      onClick={() => void removePhoto(index)}
                      size="icon-sm"
                      type="button"
                      variant="destructive"
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
                <Input
                  aria-label={`Caption foto ${index + 1}`}
                  maxLength={300}
                  onChange={(event) => {
                    const next = photos.map((item, photoIndex) =>
                      photoIndex === index
                        ? { ...item, caption: event.currentTarget.value }
                        : item
                    )
                    setPhotos(next)
                  }}
                  placeholder="Caption foto (opsional)"
                  value={photo.caption}
                />
                <Button
                  aria-pressed={isCover}
                  className="w-full justify-center"
                  onClick={() => chooseCover(photo.path)}
                  size="sm"
                  type="button"
                  variant={isCover ? "default" : "outline"}
                >
                  {isCover ? (
                    <>
                      <Check aria-hidden="true" className="size-3.5" />
                      Foto sampul terpilih
                    </>
                  ) : (
                    <>
                      <Star aria-hidden="true" className="size-3.5" />
                      Jadikan foto sampul
                    </>
                  )}
                </Button>
              </div>
            )
          })}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Belum ada foto. Foto sampul wajib dipilih untuk menerbitkan kegiatan.
        </p>
      )}
    </section>
  )
}
