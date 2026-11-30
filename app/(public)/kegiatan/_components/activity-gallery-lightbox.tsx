"use client"

import Image from "next/image"
import { useState } from "react"
import { ChevronLeft, ChevronRight, Expand } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import type { PublicActivity } from "@/lib/activities"

export function ActivityGalleryLightbox({
  photos,
  title,
}: {
  photos: PublicActivity["photos"]
  title: string
}) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const selectedPhoto =
    selectedIndex === null ? null : (photos[selectedIndex] ?? null)

  function move(direction: -1 | 1) {
    setSelectedIndex((current) => {
      if (current === null) return current
      return (current + direction + photos.length) % photos.length
    })
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, index) => (
          <button
            aria-label={`Lihat foto ${index + 1}${
              photo.caption ? `: ${photo.caption}` : ""
            }`}
            className="group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-[20px] border border-[#e3e8e2] bg-[#f6f8f5] text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a5a1a] dark:border-[#222c25] dark:bg-[#141b16]"
            key={photo.id}
            onClick={() => setSelectedIndex(index)}
            type="button"
          >
            <Image
              alt={photo.caption || `${title} — foto ${index + 1}`}
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              fill
              loading="lazy"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              src={photo.url}
            />
            <span className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-[#0f3d2e]/80 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
              <Expand aria-hidden="true" size={16} />
            </span>
            {photo.caption ? (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#081a12]/85 via-[#081a12]/45 to-transparent p-4 pt-10 text-sm font-medium text-white">
                {photo.caption}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <Dialog
        onOpenChange={(open) => {
          if (!open) setSelectedIndex(null)
        }}
        open={selectedPhoto !== null}
      >
        <DialogContent
          className="max-w-[calc(100%-1rem)] gap-3 rounded-3xl border border-white/10 bg-[#0c110e] p-3 text-white sm:max-w-6xl sm:p-4"
          showCloseButton
        >
          <DialogTitle className="sr-only">
            {selectedPhoto?.caption || `${title} — foto`}
          </DialogTitle>
          {selectedPhoto ? (
            <div className="relative flex min-h-[50vh] items-center justify-center sm:min-h-[75vh]">
              <Image
                alt={selectedPhoto.caption || title}
                className="object-contain"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 1152px"
                src={selectedPhoto.url}
              />
              {photos.length > 1 ? (
                <>
                  <Button
                    aria-label="Foto sebelumnya"
                    className="absolute left-2 z-10 rounded-full bg-white/15 text-white backdrop-blur-md hover:bg-white/25"
                    onClick={() => move(-1)}
                    size="icon"
                    type="button"
                    variant="secondary"
                  >
                    <ChevronLeft />
                  </Button>
                  <Button
                    aria-label="Foto berikutnya"
                    className="absolute right-2 z-10 rounded-full bg-white/15 text-white backdrop-blur-md hover:bg-white/25"
                    onClick={() => move(1)}
                    size="icon"
                    type="button"
                    variant="secondary"
                  >
                    <ChevronRight />
                  </Button>
                </>
              ) : null}
            </div>
          ) : null}
          <p
            aria-live="polite"
            className="px-2 pb-1 text-center text-sm text-white/85"
          >
            {selectedPhoto?.caption ||
              (selectedIndex === null
                ? ""
                : `${title} — ${selectedIndex + 1} dari ${photos.length}`)}
          </p>
        </DialogContent>
      </Dialog>
    </>
  )
}
