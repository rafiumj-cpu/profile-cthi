"use client"

import Image from "next/image"
import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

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
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((photo, index) => (
          <button
            aria-label={`Lihat foto ${index + 1}${
              photo.caption ? `: ${photo.caption}` : ""
            }`}
            className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-muted text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            key={photo.id}
            onClick={() => setSelectedIndex(index)}
            type="button"
          >
            <Image
              alt={photo.caption || `${title} — foto ${index + 1}`}
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              fill
              loading="lazy"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 320px"
              src={photo.url}
            />
            {photo.caption ? (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-8 text-sm text-white">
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
          className="max-w-[calc(100%-1rem)] gap-2 border-0 bg-black p-2 text-white sm:max-w-6xl"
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
                    className="absolute left-2 z-10 rounded-full"
                    onClick={() => move(-1)}
                    size="icon"
                    type="button"
                    variant="secondary"
                  >
                    <ChevronLeft />
                  </Button>
                  <Button
                    aria-label="Foto berikutnya"
                    className="absolute right-2 z-10 rounded-full"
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
          <p aria-live="polite" className="px-2 pb-1 text-center text-sm">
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
