"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, ChevronRight, Sprout } from "lucide-react"

import { cn } from "@/lib/utils"

interface ProductImageGalleryProps {
  images: string[]
  productName: string
}

export function ProductImageGallery({
  images,
  productName,
}: ProductImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const pointerStart = useRef<{ x: number; y: number } | null>(null)
  const safeIndex = images.length > 0 ? Math.min(activeIndex, images.length - 1) : 0
  const activeUrl = images[safeIndex] ?? null

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % images.length)
  }

  function finishSwipe(x: number, y: number, target: EventTarget | null) {
    const start = pointerStart.current
    pointerStart.current = null
    if (!start || images.length < 2) return
    if (target instanceof Element && target.closest("button")) return

    const deltaX = x - start.x
    const deltaY = y - start.y
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) {
      return
    }

    if (deltaX < 0) {
      goNext()
    } else {
      goPrev()
    }
  }

  return (
    <div className="space-y-3">
      <div
        className="relative aspect-[4/3] touch-pan-y overflow-hidden rounded-[28px] border border-border bg-surface-subtle shadow-elevated"
        onPointerDown={(event) => {
          if (
            event.isPrimary &&
            !(event.target instanceof Element && event.target.closest("button"))
          ) {
            pointerStart.current = { x: event.clientX, y: event.clientY }
          } else {
            pointerStart.current = null
          }
        }}
        onPointerUp={(event) =>
          finishSwipe(event.clientX, event.clientY, event.target)
        }
        onPointerCancel={() => {
          pointerStart.current = null
        }}
      >
        {activeUrl ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeUrl}
              animate={{ opacity: 1, scale: 1 }}
              className="relative h-full w-full"
              exit={{ opacity: 0, scale: 0.985 }}
              initial={{ opacity: 0, scale: 1.015 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <Image
                alt={`${productName} - Foto ${safeIndex + 1}`}
                className="object-cover"
                fill
                priority={safeIndex === 0}
                sizes="(max-width: 1024px) 100vw, 50vw"
                src={activeUrl}
              />
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-primary-soft to-hero-sky-top p-8 text-center text-primary-soft-foreground">
            <Sprout aria-hidden="true" size={40} />
            <span className="text-lg font-semibold">{productName}</span>
          </div>
        )}

        {images.length > 1 ? (
          <>
            <button
              aria-label="Foto sebelumnya"
              className="absolute left-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/90 text-text shadow-sm backdrop-blur-sm transition hover:bg-surface"
              onClick={goPrev}
              type="button"
            >
              <ChevronLeft aria-hidden="true" size={18} />
            </button>
            <button
              aria-label="Foto berikutnya"
              className="absolute right-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/90 text-text shadow-sm backdrop-blur-sm transition hover:bg-surface"
              onClick={goNext}
              type="button"
            >
              <ChevronRight aria-hidden="true" size={18} />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full border border-border bg-surface/90 px-3 py-1 text-xs font-medium text-text shadow-sm backdrop-blur-sm">
              {safeIndex + 1} / {images.length}
            </span>
          </>
        ) : null}
      </div>

      {images.length > 1 ? (
        <div
          aria-label={`Galeri foto ${productName}`}
          className="grid grid-cols-5 gap-2 sm:gap-2.5"
          role="list"
        >
          {images.map((url, index) => {
            const isSelected = index === safeIndex
            return (
              <button
                key={url}
                aria-current={isSelected ? "true" : undefined}
                aria-label={`Pilih foto ${index + 1}`}
                className={cn(
                  "relative aspect-[4/3] overflow-hidden rounded-xl border bg-surface-subtle transition",
                  isSelected
                    ? "border-primary ring-2 ring-primary/35"
                    : "border-border opacity-75 hover:opacity-100",
                )}
                onClick={() => setActiveIndex(index)}
                type="button"
              >
                <Image
                  alt=""
                  className="object-cover"
                  fill
                  sizes="120px"
                  src={url}
                />
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
