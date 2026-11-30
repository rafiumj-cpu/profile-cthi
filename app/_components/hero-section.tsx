import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Sprout } from "lucide-react"

import type { OnionPriceBoard } from "@/lib/onion-prices"

import { DailyOnionPriceSlider } from "./daily-onion-price-slider"

export function HeroSection({
  logoUrl,
  tagline,
  onionPriceBoard,
}: {
  logoUrl: string | null
  tagline: string | null
  onionPriceBoard: Pick<
    OnionPriceBoard,
    "published_date" | "source_location" | "items"
  >
}) {
  return (
    <div className="px-2.5 pt-2.5 pb-2.5 sm:px-4 sm:pt-3 sm:pb-4">
      <section
        id="beranda"
        className="relative isolate flex min-h-[calc(100svh-5.75rem)] scroll-mt-24 flex-col overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0f3d2e] via-[#1a5c45] to-[#2d7a5a] py-6 text-white shadow-2xl sm:min-h-[calc(100svh-6.5rem)] sm:rounded-[30px] sm:py-8"
      >
        <div className="mx-auto flex w-full flex-1 flex-col px-5 sm:px-8 lg:px-12">
          <div className="grid flex-1 grid-cols-1 items-stretch gap-6 lg:grid-cols-[1.08fr_1fr] lg:gap-10">
            <div className="flex flex-col items-start justify-center gap-4 lg:gap-5">
              <p className="text-xs font-semibold tracking-[0.17em] text-[#98cf93] uppercase">
                Clinic Tanaman Hortikultura Indonesia
              </p>

              <h1 className="max-w-2xl text-4xl leading-[1.08] font-bold tracking-tight sm:text-5xl xl:text-6xl">
                {tagline || "Bersama CTHI, Petani Sejahtera"}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
                CTHI mendampingi petani melalui konsultasi, diagnosa, praktik
                budidaya berkelanjutan, dan penyaluran hasil.
              </p>

              <Link
                href="#tentang"
                className="inline-flex min-h-11 items-center gap-2.5 rounded-full bg-[#dff4dc] px-6 py-2.5 text-sm font-semibold text-[#06260c] transition hover:-translate-y-0.5 hover:bg-[#c9ecc5]"
              >
                Kenali Kami <ArrowRight aria-hidden="true" size={18} />
              </Link>

              <DailyOnionPriceSlider board={onionPriceBoard} />
            </div>

            <div
              aria-label="Ilustrasi pertanian dan tanaman CTHI"
              role="img"
              className="relative min-h-[340px] overflow-hidden rounded-3xl bg-gradient-to-b from-[#a8d8a3] to-[#8cc788] sm:min-h-[400px] lg:h-full lg:min-h-0"
            >
              <div className="absolute top-[10%] right-[12%] size-16 rounded-full bg-white/55" />
              <div className="absolute inset-x-[-14%] bottom-[8%] h-[46%] -rotate-6 rounded-[50%_50%_0_0] bg-[#5fae62] opacity-70" />
              <div className="absolute inset-x-[-14%] bottom-0 h-[36%] rotate-3 rounded-[50%_50%_0_0] bg-[#2f8a3d]" />
              <div className="absolute right-[-8%] bottom-[-16%] left-[3%] z-[1] h-[42%] -rotate-6 bg-[repeating-linear-gradient(133deg,transparent_0_35px,rgb(191_229_184/76%)_36px_39px,transparent_40px_68px)] opacity-80" />

              <div className="absolute top-1/2 left-1/2 z-[2] grid aspect-square w-[46%] max-w-[240px] -translate-x-1/2 -translate-y-1/2 place-items-center overflow-hidden rounded-full border-[6px] border-white bg-white text-4xl font-bold tracking-tight text-[#04430f] shadow-xl sm:w-[48%] sm:max-w-[260px]">
                {logoUrl ? (
                  <Image
                    alt=""
                    fill
                    priority
                    sizes="(max-width: 760px) 70vw, 260px"
                    src={logoUrl}
                    className="rounded-full object-cover"
                  />
                ) : (
                  <span>CTHI</span>
                )}
              </div>

              <div className="absolute top-4 left-4 z-[3] max-w-[78%] rounded-2xl bg-[#dff4dc] px-4 py-3.5 text-[#06260c] shadow-lg sm:top-5 sm:left-5 sm:max-w-xs">
                <span className="block text-sm">
                  Pertanian Ramah Lingkungan
                </span>
                <strong className="mt-0.5 block text-xl leading-snug sm:text-2xl">
                  Tanah &amp; Tanaman Sehat
                </strong>
              </div>

              <div className="absolute right-4 bottom-4 z-[3] flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-2xl bg-[#dff4dc] px-4 py-3 text-[#06260c] shadow-lg sm:right-5 sm:bottom-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white">
                  <Sprout aria-hidden="true" size={24} />
                </span>
                <span>
                  <strong className="block text-base leading-snug">
                    Clinic Tanaman
                  </strong>
                  <small className="mt-0.5 block text-sm">
                    #Petani Sejahtera
                  </small>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
