"use client"

import Image from "next/image"
import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowLeft, ArrowRight, Sprout } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { MotionFadeIn } from "@/components/motion"

export function AboutHighlight({
  companyName,
  about,
  gallery,
}: {
  companyName: string
  about: string | null
  gallery: string[]
}) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<
    boolean | null
  >(null)
  const pointerStart = useRef<{ x: number; y: number } | null>(null)
  const currentIndex = gallery.length ? activeIndex % gallery.length : 0

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches)
    updatePreference()
    mediaQuery.addEventListener("change", updatePreference)
    return () => mediaQuery.removeEventListener("change", updatePreference)
  }, [])

  useEffect(() => {
    if (gallery.length < 2 || paused || prefersReducedMotion !== false) {
      return
    }

    const timeout = window.setTimeout(() => {
      setActiveIndex(
        (current) => ((current % gallery.length) + 1) % gallery.length
      )
    }, 7000)

    return () => window.clearTimeout(timeout)
  }, [currentIndex, gallery.length, paused, prefersReducedMotion])

  function showSlide(index: number) {
    setActiveIndex((index + gallery.length) % gallery.length)
  }

  function finishSwipe(x: number, y: number, target: EventTarget | null) {
    const start = pointerStart.current
    pointerStart.current = null
    if (!start || gallery.length < 2) return
    if (target instanceof Element && target.closest("button")) return

    const deltaX = x - start.x
    const deltaY = y - start.y
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) {
      return
    }

    showSlide(currentIndex + (deltaX < 0 ? 1 : -1))
  }

  return (
    <section
      className="mx-auto w-full max-w-7xl scroll-mt-20 px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16"
      id="tentang"
    >
      <div className="grid grid-cols-1 items-center gap-6 md:gap-8 lg:grid-cols-[0.95fr_1fr] lg:gap-12">
        <MotionFadeIn>
          <div
            aria-label={
              gallery.length
                ? `Slideshow foto ${companyName}. Geser untuk mengganti foto.`
                : "Growing with nature"
            }
            className="about-fallback-bg relative aspect-[4/3] w-full touch-pan-y overflow-hidden rounded-2xl sm:aspect-[16/10] sm:rounded-3xl lg:aspect-[5/4] lg:max-h-[400px]"
            onBlurCapture={(event) => {
              if (
                !event.currentTarget.contains(
                  event.relatedTarget as Node | null
                )
              ) {
                setPaused(false)
              }
            }}
            onFocusCapture={() => setPaused(true)}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onPointerCancel={() => {
              pointerStart.current = null
            }}
            onPointerDown={(event) => {
              if (event.isPrimary) {
                pointerStart.current = { x: event.clientX, y: event.clientY }
              }
            }}
            onPointerUp={(event) =>
              finishSwipe(event.clientX, event.clientY, event.target)
            }
            role="region"
          >
            {gallery.length ? (
              <>
                <AnimatePresence initial={false} mode="wait">
                  <motion.div
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute inset-0"
                    exit={{ opacity: 0 }}
                    initial={{ opacity: 0, scale: 1.03 }}
                    key={gallery[currentIndex]}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Image
                      alt={`${companyName} - foto ${currentIndex + 1}`}
                      className="object-cover"
                      fill
                      sizes="(max-width: 1024px) 100vw, 48vw"
                      src={gallery[currentIndex]!}
                      unoptimized
                    />
                  </motion.div>
                </AnimatePresence>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-scrim-dark/60 via-transparent to-scrim-dark/10"
                />
                {gallery.length > 1 ? (
                  <div
                    aria-label="Navigasi slideshow"
                    className="pointer-events-none absolute inset-x-3 top-1/2 z-[1] flex -translate-y-1/2 items-center justify-between sm:inset-x-4"
                  >
                    <motion.button
                      aria-label="Foto sebelumnya"
                      className="pointer-events-auto grid size-8 cursor-pointer place-items-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:size-9"
                      onClick={() => showSlide(currentIndex - 1)}
                      type="button"
                      whileTap={{ scale: 0.9 }}
                    >
                      <ArrowLeft aria-hidden="true" size={16} />
                    </motion.button>
                    <motion.button
                      aria-label="Foto berikutnya"
                      className="pointer-events-auto grid size-8 cursor-pointer place-items-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:size-9"
                      onClick={() => showSlide(currentIndex + 1)}
                      type="button"
                      whileTap={{ scale: 0.9 }}
                    >
                      <ArrowRight aria-hidden="true" size={16} />
                    </motion.button>
                  </div>
                ) : null}
              </>
            ) : (
              <>
                <div
                  aria-hidden="true"
                  className="absolute top-[5%] left-[8%] aspect-[0.68] w-[34%] max-w-[180px] rotate-[15deg] rounded-[100%_0_100%_0] border border-hero-leaf-border bg-hero-leaf-tint"
                />
                <div
                  aria-hidden="true"
                  className="absolute right-[7%] bottom-[12%] aspect-[0.68] w-[34%] max-w-[180px] rotate-[190deg] rounded-[100%_0_100%_0] border border-hero-leaf-border bg-hero-leaf-tint"
                />
                <div className="absolute inset-0 flex items-center justify-center pb-14 sm:pb-16">
                  <div className="z-[1] flex size-32 flex-col items-center justify-center gap-2 rounded-full border border-hero-leaf-border bg-surface/90 px-3 text-center text-primary shadow-elevated sm:size-40 sm:gap-2.5">
                    <Sprout aria-hidden="true" size={32} />
                    <span className="text-[11px] leading-tight tracking-[0.08em] uppercase">
                      Growing with nature
                    </span>
                  </div>
                </div>
              </>
            )}

            <div className="absolute inset-x-3 bottom-3 z-[1] flex flex-col gap-2 sm:inset-x-4 sm:bottom-4">
              {gallery.length > 1 ? (
                <div className="flex items-center justify-center gap-1.5 self-center rounded-full bg-scrim-dark/45 px-2.5 py-1.5 backdrop-blur-xs">
                  {gallery.map((src, index) => (
                    <button
                      aria-label={`Tampilkan foto ${index + 1}`}
                      aria-pressed={index === currentIndex}
                      className={`size-2 cursor-pointer rounded-full transition-all motion-reduce:transition-none ${
                        index === currentIndex
                          ? "scale-125 bg-white"
                          : "bg-white/55 hover:bg-white/85"
                      }`}
                      key={src}
                      onClick={() => showSlide(index)}
                      type="button"
                    />
                  ))}
                </div>
              ) : null}

              <div className="flex flex-col gap-0.5 rounded-xl bg-caption-overlay px-3.5 py-2.5 text-hero-foreground backdrop-blur-xs">
                <span className="text-[11px] opacity-80 sm:text-xs">
                  Fokus kami
                </span>
                <strong className="text-sm font-medium sm:text-base">
                  Alam terjaga, petani berdaya.
                </strong>
              </div>
            </div>
          </div>
        </MotionFadeIn>

        <MotionFadeIn className="flex flex-col items-start gap-3.5 sm:gap-4" delay={0.08}>
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            Tentang Kami
          </p>
          <h2 className="text-2xl leading-tight font-semibold tracking-tight text-text sm:text-3xl lg:text-[2.125rem]">
            Merawat tanaman,
            <br />
            menumbuhkan harapan.
          </h2>
          <p className="text-sm leading-relaxed whitespace-pre-line text-text-muted sm:text-base">
            {about ||
              "Kami memadukan ilmu budidaya ramah lingkungan dengan pendampingan langsung. Tujuannya sederhana: memperbaiki kesehatan tanah dan tanaman, menjaga ekosistem Indonesia, dan menciptakan petani yang maju dan sejahtera."}
          </p>
          <Link
            className="mt-1 inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-primary-hover"
            href="/tentang"
          >
            Profil Lengkap <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </MotionFadeIn>
      </div>
    </section>
  )
}
