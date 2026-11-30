"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Leaf, Sprout } from "lucide-react"
import { useEffect, useRef, useState } from "react"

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
      className="mx-auto w-full max-w-[1600px] scroll-mt-24 px-5 py-14 sm:px-8 sm:py-20 lg:px-16 lg:py-24"
      id="tentang"
    >
      <div className="grid grid-cols-1 items-center gap-8 md:gap-12 lg:grid-cols-[1fr_0.95fr] lg:gap-20">
        <div
          aria-label={
            gallery.length
              ? `Slideshow foto ${companyName}. Geser untuk mengganti foto.`
              : "Growing with nature"
          }
          className="relative min-h-[320px] touch-pan-y overflow-hidden rounded-[28px] bg-[radial-gradient(ellipse_at_70%_22%,rgb(255_255_255/68%),transparent_25%),linear-gradient(145deg,#dff4dc,#a8d8a3_62%,#75b978)] sm:min-h-[420px] lg:min-h-[500px]"
          onFocusCapture={() => setPaused(true)}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onPointerDown={(event) => {
            if (event.isPrimary) {
              pointerStart.current = { x: event.clientX, y: event.clientY }
            }
          }}
          onPointerUp={(event) =>
            finishSwipe(event.clientX, event.clientY, event.target)
          }
          onPointerCancel={() => {
            pointerStart.current = null
          }}
          onBlurCapture={(event) => {
            if (
              !event.currentTarget.contains(event.relatedTarget as Node | null)
            ) {
              setPaused(false)
            }
          }}
          role="region"
        >
          {gallery.length ? (
            <>
              <Image
                alt={`${companyName} - foto ${currentIndex + 1}`}
                className="object-cover motion-safe:animate-[about-gallery-slide-in_700ms_ease-out_both]"
                fill
                key={gallery[currentIndex]}
                sizes="(max-width: 1024px) 100vw, 50vw"
                src={gallery[currentIndex]!}
                unoptimized
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10"
              />
              {gallery.length > 1 ? (
                <div
                  aria-label="Kontrol slideshow"
                  className="absolute inset-x-5 bottom-24 z-[1] flex items-center justify-between"
                >
                  <button
                    aria-label="Foto sebelumnya"
                    className="grid size-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    onClick={() => showSlide(currentIndex - 1)}
                    type="button"
                  >
                    <ArrowLeft aria-hidden="true" size={18} />
                  </button>
                  <div className="flex items-center gap-2">
                    {gallery.map((src, index) => (
                      <button
                        aria-label={`Tampilkan foto ${index + 1}`}
                        aria-pressed={index === currentIndex}
                        className={`size-2.5 rounded-full transition-all motion-reduce:transition-none ${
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
                  <button
                    aria-label="Foto berikutnya"
                    className="grid size-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    onClick={() => showSlide(currentIndex + 1)}
                    type="button"
                  >
                    <ArrowRight aria-hidden="true" size={18} />
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <>
              <div className="absolute top-[5%] left-[8%] aspect-[0.68] w-[38%] max-w-[220px] rotate-[15deg] rounded-[100%_0_100%_0] border border-[#04430f]/16 bg-[#04430f]/9" />
              <div className="absolute right-[7%] bottom-[7%] aspect-[0.68] w-[38%] max-w-[220px] rotate-[190deg] rounded-[100%_0_100%_0] border border-[#04430f]/16 bg-[#04430f]/9" />
              <div className="absolute inset-0 grid place-items-center">
                <div className="z-[1] flex aspect-square w-40 flex-col items-center justify-center gap-3 rounded-full border border-[#04430f]/24 bg-white/84 text-[#04430f] shadow-xl sm:w-52">
                  <Sprout aria-hidden="true" size={40} />
                  <span className="text-xs tracking-[0.08em] uppercase">
                    Growing with nature
                  </span>
                </div>
              </div>
            </>
          )}
          <div className="absolute inset-x-5 bottom-5 z-[1] flex flex-col gap-0.5 rounded-2xl bg-[#04430f]/88 px-4 py-3.5 text-white">
            <span className="text-xs opacity-80">Fokus kami</span>
            <strong className="text-base font-medium sm:text-xl">
              Alam terjaga, petani berdaya.
            </strong>
          </div>
        </div>
        <div className="flex flex-col items-start gap-4 sm:gap-5">
          <p className="text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase">
            Tentang {companyName}
          </p>
          <h2 className="text-3xl leading-[1.1] font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            Merawat tanaman,
            <br />
            menumbuhkan harapan.
          </h2>
          <p className="text-base leading-relaxed whitespace-pre-line text-[#5d6b62] sm:text-lg dark:text-[#9aa89f]">
            {about ||
              "Kami memadukan ilmu budidaya ramah lingkungan dengan pendampingan langsung. Tujuannya sederhana: memperbaiki kesehatan tanah dan tanaman, menjaga ekosistem Indonesia, dan menciptakan petani yang maju dan sejahtera."}
          </p>
          <Link
            className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-[#111] px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#262626]"
            href="/tentang"
          >
            Tentang Kami <ArrowRight aria-hidden="true" size={18} />
          </Link>
          <div className="mt-1 flex flex-wrap gap-2.5">
            {["Tanah sehat", "Budidaya berkelanjutan", "Petani sejahtera"].map(
              (item) => (
                <span
                  className="inline-flex items-center gap-2 rounded-full border border-[#e3e8e2] px-3 py-2 text-xs text-[#5d6b62] dark:border-[#222c25] dark:text-[#9aa89f]"
                  key={item}
                >
                  <Leaf
                    aria-hidden="true"
                    className="text-[#0a5a1a]"
                    size={16}
                  />
                  {item}
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
