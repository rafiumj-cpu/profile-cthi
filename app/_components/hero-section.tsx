import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { MotionStagger, MotionStaggerItem } from "@/components/motion"

import { HeroCelestialScene } from "./hero-celestial-scene"

export function HeroSection({
  logoUrl,
  tagline,
}: {
  logoUrl: string | null
  tagline: string | null
}) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-2.5 pb-2 sm:px-6 sm:pt-3 sm:pb-3 lg:px-8">
      <section
        id="beranda"
        className="relative isolate scroll-mt-20 overflow-hidden rounded-2xl border border-hero-border bg-gradient-to-br from-hero-from via-hero-via to-hero-to px-5 py-6 text-hero-foreground shadow-hero sm:rounded-3xl sm:px-7 sm:py-8 lg:px-8 lg:py-10"
      >
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-8">
          <MotionStagger
            className="flex min-w-0 flex-col items-start gap-3 sm:gap-4"
            immediate
            stagger={0.07}
          >
            <MotionStaggerItem>
              <p className="text-[11px] font-semibold tracking-[0.16em] text-hero-eyebrow uppercase sm:text-xs">
                Klinik &amp; Pendampingan Hortikultura
              </p>
            </MotionStaggerItem>

            <MotionStaggerItem>
              <h1 className="max-w-xl text-2xl leading-[1.15] font-bold tracking-tight sm:text-3xl lg:text-[2.25rem] xl:text-[2.5rem]">
                {tagline || "Bersama CTHI, Petani Sejahtera"}
              </h1>
            </MotionStaggerItem>

            <MotionStaggerItem>
              <p className="max-w-lg text-sm leading-relaxed text-hero-foreground/90 sm:text-[0.95rem]">
                Pendampingan konsultasi, diagnosa tanaman, budidaya ramah
                lingkungan, dan penyaluran hasil panen.
              </p>
            </MotionStaggerItem>

            <MotionStaggerItem>
              <Link
                href="#tentang"
                className="mt-1 inline-flex min-h-10 items-center gap-2 rounded-full bg-hero-cta-bg px-5 py-2 text-sm font-semibold text-hero-cta-foreground transition hover:-translate-y-0.5 hover:bg-hero-cta-hover"
              >
                Kenali Kami <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </MotionStaggerItem>
          </MotionStagger>

          <HeroCelestialScene logoUrl={logoUrl} />
        </div>
      </section>
    </div>
  )
}
