"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"

import type { OnionPriceBoard, OnionPriceItem } from "@/lib/onion-prices"

function formatPrice(value: number) {
  return `Rp ${new Intl.NumberFormat("id-ID").format(value)}`
}

function formatPriceRange(minimum: number, maximum: number) {
  const format = (value: number) => new Intl.NumberFormat("id-ID").format(value)
  return `Rp ${format(minimum)}–${format(maximum)}`
}

function formatDate(value: string | null) {
  if (!value) return null
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`))
}

function PriceCard({ item }: { item: OnionPriceItem }) {
  const difference =
    item.previousPriceMin === null || item.previousPriceMax === null
      ? null
      : (item.priceMin + item.priceMax) / 2 -
        (item.previousPriceMin + item.previousPriceMax) / 2
  const movement =
    difference === null
      ? "Harga baru"
      : difference > 0
        ? `▲ rata-rata naik ${formatPrice(difference)}`
        : difference < 0
          ? `▼ rata-rata turun ${formatPrice(Math.abs(difference))}`
          : "● rata-rata stabil"
  const movementClass =
    difference === null || difference === 0
      ? "text-current/70"
      : difference > 0
        ? "text-[#12703f] dark:text-[#83d9a1]"
        : "text-[#b3261e] dark:text-[#ff8c82]"

  return (
    <article className="flex min-h-[152px] min-w-0 flex-[0_0_86%] snap-start flex-col gap-1 rounded-[20px] bg-[#e9e4d2] p-3 text-[#0d2b20] sm:flex-[0_0_calc(50%-6px)] sm:p-3 dark:bg-[#302e22] dark:text-[#e9f0ea]">
      <h3 className="text-sm leading-tight font-semibold sm:text-base">
        Bawang Merah {item.name}
      </h3>
      <p className="text-lg leading-tight font-bold tracking-tight sm:text-xl">
        {formatPriceRange(item.priceMin, item.priceMax)}
        <span className="ml-1 text-xs font-medium opacity-70">/kg</span>
      </p>
      <p className={`text-xs font-semibold ${movementClass}`}>{movement}</p>
      <p className="mt-auto pt-1 text-[11px] opacity-75 sm:text-xs">
        Kemarin:{" "}
        {item.previousPriceMin === null || item.previousPriceMax === null
          ? "—"
          : formatPriceRange(item.previousPriceMin, item.previousPriceMax)}
      </p>
    </article>
  )
}

export function DailyOnionPriceSlider({
  board,
}: {
  board: Pick<OnionPriceBoard, "published_date" | "source_location" | "items">
}) {
  const [firstVisible, setFirstVisible] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const visibleItems = board.items

  useEffect(() => {
    const track = trackRef.current
    if (!track || visibleItems.length < 2) return

    const intervalId = window.setInterval(() => {
      const firstCard = track.firstElementChild
      if (!(firstCard instanceof HTMLElement)) return

      const step =
        firstCard.getBoundingClientRect().width +
        Number.parseFloat(getComputedStyle(track).columnGap || "0")
      const atEnd =
        track.scrollLeft + track.clientWidth >= track.scrollWidth - step / 2

      if (atEnd) {
        track.scrollTo({ left: 0, behavior: "smooth" })
      } else {
        track.scrollBy({ left: step, behavior: "smooth" })
      }
    }, 6000)

    return () => window.clearInterval(intervalId)
  }, [visibleItems])

  function updateVisibleIndex() {
    const track = trackRef.current
    const firstCard = track?.firstElementChild
    if (!track || !(firstCard instanceof HTMLElement)) {
      setFirstVisible(0)
      return
    }
    const gap = Number.parseFloat(getComputedStyle(track).columnGap || "0")
    setFirstVisible(
      Math.min(
        visibleItems.length - 1,
        Math.round(track.scrollLeft / (firstCard.offsetWidth + gap))
      )
    )
  }

  function slide(direction: -1 | 1) {
    const track = trackRef.current
    if (!track) return
    const firstCard = track.firstElementChild
    const gap = Number.parseFloat(getComputedStyle(track).columnGap || "0")
    const step =
      firstCard instanceof HTMLElement
        ? firstCard.offsetWidth + gap
        : track.clientWidth
    const atEnd =
      track.scrollLeft + track.clientWidth >= track.scrollWidth - step / 2
    if (direction > 0 && atEnd) {
      track.scrollTo({ left: 0, behavior: "smooth" })
    } else if (direction < 0 && track.scrollLeft <= step / 2) {
      track.scrollTo({ left: track.scrollWidth, behavior: "smooth" })
    } else {
      track.scrollBy({ left: direction * step, behavior: "smooth" })
    }
  }

  const formattedDate = formatDate(board.published_date)

  return (
    <section
      aria-labelledby="daily-onion-prices-heading"
      className="mt-auto w-full pt-4"
    >
      <div className="mb-2.5">
        <div>
          <h2
            className="text-lg font-semibold tracking-tight sm:text-xl"
            id="daily-onion-prices-heading"
          >
            Harga Bawang Merah Hari Ini
          </h2>
          <p className="text-xs text-white/75">
            {formattedDate
              ? `Diperbarui ${formattedDate} · harga per kg`
              : "Harga harian akan ditampilkan di sini."}
          </p>
          {board.source_location ? (
            <p className="text-xs text-white/75">
              Sumber lokasi: {board.source_location}
            </p>
          ) : null}
        </div>
      </div>

      <div className="relative">
        {visibleItems.length ? (
          <div
            aria-label="Daftar harga bawang merah, geser ke samping"
            className="flex w-full snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto scroll-smooth py-1 [&::-webkit-scrollbar]:hidden"
            onScroll={updateVisibleIndex}
            ref={trackRef}
            role="region"
            tabIndex={0}
          >
            {visibleItems.map((item) => (
              <PriceCard item={item} key={item.id} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-white/10 px-4 py-6 text-sm text-white/85">
            Harga belum diterbitkan. Silakan periksa kembali nanti.
          </p>
        )}
        {visibleItems.length > 1 ? (
          <div className="mt-2 flex items-center gap-2">
            <button
              aria-label="Harga sebelumnya"
              className="grid size-8 place-items-center rounded-full border border-white/45 bg-white/10 text-white transition hover:bg-white/25"
              onClick={() => slide(-1)}
              type="button"
            >
              <ArrowLeft aria-hidden="true" size={16} />
            </button>
            <button
              aria-label="Harga berikutnya"
              className="grid size-8 place-items-center rounded-full border border-white/45 bg-white/10 text-white transition hover:bg-white/25"
              onClick={() => slide(1)}
              type="button"
            >
              <ArrowRight aria-hidden="true" size={16} />
            </button>
            <span aria-live="polite" className="ml-1 text-xs text-white/80">
              {firstVisible + 1}–
              <span className="sm:hidden">
                {Math.min(visibleItems.length, firstVisible + 1)}
              </span>
              <span className="hidden sm:inline">
                {Math.min(visibleItems.length, firstVisible + 2)}
              </span>{" "}
              dari {visibleItems.length} jenis
            </span>
          </div>
        ) : null}
      </div>
    </section>
  )
}
