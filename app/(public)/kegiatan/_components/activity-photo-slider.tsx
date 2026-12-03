"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, ChevronRight, Expand } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

export interface ActivitySliderPhoto {
  id: string
  url: string
  caption?: string
}

interface ActivityPhotoSliderProps {
  photos: ActivitySliderPhoto[]
  title: string
  intervalMs?: number
  framed?: boolean
}

export function ActivityPhotoSlider({
  photos,
  title,
  intervalMs = 6000,
  framed = false,
}: ActivityPhotoSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const total = photos.length
  const safeIndex = total > 0 ? activeIndex % total : 0
  const activePhoto = photos[safeIndex] ?? null

  useEffect(() => {
    if (total <= 1 || isPaused || lightboxOpen) return

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total)
    }, intervalMs)

    return () => window.clearInterval(timer)
  }, [total, isPaused, lightboxOpen, intervalMs])

  if (!activePhoto) return null

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total)
  }

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % total)
  }

  return (
    <>
      <div
        aria-label={`Slider foto ${title}`}
        aria-roledescription="carousel"
        className={cn(
          "relative aspect-[16/9] w-full overflow-hidden bg-surface-subtle",
          !framed &&
            "mx-auto max-w-5xl rounded-[28px] border border-border shadow-elevated",
        )}
        onBlur={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activePhoto.id}
            animate={{ opacity: 1, scale: 1 }}
            className="relative h-full w-full"
            exit={{ opacity: 0, scale: 0.99 }}
            initial={{ opacity: 0, scale: 1.015 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image
              alt={activePhoto.caption || `${title} — foto ${safeIndex + 1}`}
              className="object-cover"
              fill
              priority={safeIndex === 0}
              sizes="(max-width: 1024px) 100vw, 1024px"
              src={activePhoto.url}
            />
          </motion.div>
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-scrim-dark/80 via-scrim-dark/35 to-transparent" />

        <button
          aria-label="Perbesar foto"
          className="absolute top-3.5 right-3.5 z-10 grid size-9 cursor-pointer place-items-center rounded-full border border-border bg-surface/90 text-text shadow-sm backdrop-blur-sm transition hover:bg-surface"
          onClick={() => setLightboxOpen(true)}
          type="button"
        >
          <Expand aria-hidden="true" size={16} />
        </button>

        {total > 1 ? (
          <>
            <button
              aria-label="Foto sebelumnya"
              className="absolute top-1/2 left-3.5 z-10 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-surface/90 text-text shadow-sm backdrop-blur-sm transition hover:bg-surface"
              onClick={goPrev}
              type="button"
            >
              <ChevronLeft aria-hidden="true" size={18} />
            </button>
            <button
              aria-label="Foto berikutnya"
              className="absolute top-1/2 right-3.5 z-10 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-surface/90 text-text shadow-sm backdrop-blur-sm transition hover:bg-surface"
              onClick={goNext}
              type="button"
            >
              <ChevronRight aria-hidden="true" size={18} />
            </button>
          </>
        ) : null}

        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-end justify-between gap-3 px-4 pb-4 sm:px-6 sm:pb-5">
          <p className="max-w-2xl text-xs font-medium text-white/95 drop-shadow-xs sm:text-sm">
            {activePhoto.caption || `${title} — Foto ${safeIndex + 1} dari ${total}`}
          </p>

          {total > 1 ? (
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                {photos.map((photo, index) => {
                  const isActive = index === safeIndex
                  return (
                    <button
                      aria-current={isActive ? "true" : undefined}
                      aria-label={`Lihat foto ${index + 1}`}
                      className={cn(
                        "h-2 cursor-pointer rounded-full transition-all",
                        isActive
                          ? "w-6 bg-primary-foreground"
                          : "w-2 bg-white/50 hover:bg-white/80",
                      )}
                      key={photo.id}
                      onClick={() => setActiveIndex(index)}
                      type="button"
                    />
                  )
                })}
              </div>
              <span className="rounded-full bg-scrim-dark/70 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-xs">
                {safeIndex + 1} / {total}
              </span>
            </div>
          ) : null}
        </div>

        {total > 1 && !isPaused && !lightboxOpen ? (
          <motion.div
            key={`progress-${safeIndex}`}
            animate={{ scaleX: 1 }}
            className="absolute inset-x-0 bottom-0 z-20 h-1 origin-left bg-primary"
            initial={{ scaleX: 0 }}
            transition={{ duration: intervalMs / 1000, ease: "linear" }}
          />
        ) : null}
      </div>

      <Dialog onOpenChange={setLightboxOpen} open={lightboxOpen}>
        <DialogContent
          className="max-w-[calc(100%-1rem)] gap-3 rounded-3xl border border-hero-border bg-lightbox-bg p-3 text-footer-foreground sm:max-w-6xl sm:p-4"
          showCloseButton
        >
          <DialogTitle className="sr-only">
            {activePhoto.caption || `${title} — foto ${safeIndex + 1}`}
          </DialogTitle>
          <div className="relative flex min-h-[50vh] items-center justify-center sm:min-h-[75vh]">
            <Image
              alt={activePhoto.caption || title}
              className="object-contain"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1152px"
              src={activePhoto.url}
            />
            {total > 1 ? (
              <>
                <Button
                  aria-label="Foto sebelumnya"
                  className="absolute left-2 z-10 rounded-full bg-white/15 text-white backdrop-blur-md hover:bg-white/25"
                  onClick={goPrev}
                  size="icon"
                  type="button"
                  variant="secondary"
                >
                  <ChevronLeft />
                </Button>
                <Button
                  aria-label="Foto berikutnya"
                  className="absolute right-2 z-10 rounded-full bg-white/15 text-white backdrop-blur-md hover:bg-white/25"
                  onClick={goNext}
                  size="icon"
                  type="button"
                  variant="secondary"
                >
                  <ChevronRight />
                </Button>
              </>
            ) : null}
          </div>
          <p
            aria-live="polite"
            className="px-2 pb-1 text-center text-sm text-white/85"
          >
            {activePhoto.caption || `${title} — ${safeIndex + 1} dari ${total}`}
          </p>
        </DialogContent>
      </Dialog>
    </>
  )
}
