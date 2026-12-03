"use client"

import { useEffect, useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  TrendingDown,
  TrendingUp,
} from "lucide-react"
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"

import { MotionFadeIn } from "@/components/motion"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import type { OnionPriceBoard, OnionPriceItem } from "@/lib/onion-prices"

type OnionChartPoint = {
  date: string
  shortDate: string
  fullDate: string
  avgPrice: number
  rangeLabel: string
}

const chartConfig = {
  avgPrice: {
    label: "Rata-rata",
    color: "var(--primary)",
  },
} satisfies ChartConfig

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
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`))
}

function formatShortDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`))
}

function formatFullShortDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`))
}

function shiftIsoDate(isoDate: string, deltaDays: number) {
  const date = new Date(`${isoDate}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + deltaDays)
  return date.toISOString().slice(0, 10)
}

function formatOnionTitle(name: string) {
  const trimmed = name.trim()
  if (/^bawang\b/i.test(trimmed)) {
    return trimmed.replace(/\b\w/g, (char) => char.toUpperCase())
  }
  return `Bawang Merah ${trimmed}`
}

function buildChartData(
  item: OnionPriceItem,
  publishedDate: string | null
): OnionChartPoint[] {
  if (item.history?.length) {
    return [...item.history]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-7)
      .map((point) => ({
        date: point.date,
        shortDate: formatShortDate(point.date),
        fullDate: formatFullShortDate(point.date),
        avgPrice: Math.round((point.priceMin + point.priceMax) / 2),
        rangeLabel: formatPriceRange(point.priceMin, point.priceMax),
      }))
  }

  const points: OnionChartPoint[] = []
  const todayIso = publishedDate ?? new Date().toISOString().slice(0, 10)

  if (item.previousPriceMin !== null && item.previousPriceMax !== null) {
    const prevIso = shiftIsoDate(todayIso, -1)
    points.push({
      date: prevIso,
      shortDate: formatShortDate(prevIso),
      fullDate: formatFullShortDate(prevIso),
      avgPrice: Math.round((item.previousPriceMin + item.previousPriceMax) / 2),
      rangeLabel: formatPriceRange(
        item.previousPriceMin,
        item.previousPriceMax
      ),
    })
  }

  points.push({
    date: todayIso,
    shortDate: formatShortDate(todayIso),
    fullDate: formatFullShortDate(todayIso),
    avgPrice: Math.round((item.priceMin + item.priceMax) / 2),
    rangeLabel: formatPriceRange(item.priceMin, item.priceMax),
  })

  return points
}

export function DailyOnionPriceSlider({
  board,
}: {
  board: Pick<OnionPriceBoard, "published_date" | "source_location" | "items">
}) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1)
  const [paused, setPaused] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  const visibleItems = board.items
  const currentIndex = visibleItems.length
    ? activeIndex % visibleItems.length
    : 0
  const activeItem = visibleItems[currentIndex] ?? null

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const syncPreference = () => setPrefersReducedMotion(mediaQuery.matches)
    syncPreference()
    mediaQuery.addEventListener("change", syncPreference)
    return () => mediaQuery.removeEventListener("change", syncPreference)
  }, [])

  useEffect(() => {
    if (visibleItems.length < 2 || paused || prefersReducedMotion) return

    const intervalId = window.setInterval(() => {
      setSlideDirection(1)
      setActiveIndex((current) => (current + 1) % visibleItems.length)
    }, 6500)

    return () => window.clearInterval(intervalId)
  }, [paused, prefersReducedMotion, visibleItems.length])

  const chartData = useMemo(
    () =>
      activeItem ? buildChartData(activeItem, board.published_date) : [],
    [activeItem, board.published_date]
  )

  function stepItem(direction: -1 | 1) {
    if (!visibleItems.length) return
    setSlideDirection(direction)
    setActiveIndex(
      (current) =>
        (current + direction + visibleItems.length) % visibleItems.length
    )
  }

  function selectItem(index: number) {
    if (index === currentIndex) return
    setSlideDirection(index > currentIndex ? 1 : -1)
    setActiveIndex(index)
  }

  const formattedDate = formatDate(board.published_date)

  const dailyDifference =
    activeItem &&
    activeItem.previousPriceMin !== null &&
    activeItem.previousPriceMax !== null
      ? (activeItem.priceMin + activeItem.priceMax) / 2 -
        (activeItem.previousPriceMin + activeItem.previousPriceMax) / 2
      : null

  const dailyMovement =
    dailyDifference === null
      ? "Harga baru"
      : dailyDifference > 0
        ? `▲ rata-rata naik ${formatPrice(dailyDifference)}`
        : dailyDifference < 0
          ? `▼ rata-rata turun ${formatPrice(Math.abs(dailyDifference))}`
          : "● rata-rata stabil"

  const dailyMovementClass =
    dailyDifference === null || dailyDifference === 0
      ? "text-price-card-foreground/70"
      : dailyDifference > 0
        ? "text-trend-up"
        : "text-trend-down"

  const firstPoint = chartData[0]
  const lastPoint = chartData[chartData.length - 1]
  const periodChangePct =
    firstPoint && lastPoint && firstPoint.avgPrice > 0
      ? ((lastPoint.avgPrice - firstPoint.avgPrice) / firstPoint.avgPrice) * 100
      : 0

  const periodRangeLabel =
    firstPoint && lastPoint
      ? firstPoint.date === lastPoint.date
        ? lastPoint.fullDate
        : `${firstPoint.shortDate} – ${lastPoint.fullDate}`
      : "Data terbaru"

  const minAvg = chartData.length
    ? Math.min(...chartData.map((point) => point.avgPrice))
    : 0
  const maxAvg = chartData.length
    ? Math.max(...chartData.map((point) => point.avgPrice))
    : 0

  return (
    <MotionFadeIn className="mx-auto w-full max-w-7xl px-4 pt-2 pb-2 sm:px-6 sm:pt-3 sm:pb-4 lg:px-8">
      <section
        aria-labelledby="daily-onion-prices-heading"
        className="scroll-mt-20 rounded-2xl border border-border bg-surface p-4 text-text shadow-surface sm:rounded-3xl sm:p-6"
        id="harga-bawang"
        onBlurCapture={(event) => {
          if (
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            setPaused(false)
          }
        }}
        onFocusCapture={() => setPaused(true)}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="mb-3.5 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-primary uppercase">
              Pantauan Pasar Harian
            </p>
            <h2
              className="text-lg font-semibold tracking-tight text-text sm:text-xl"
              id="daily-onion-prices-heading"
            >
              Harga Bawang Merah Hari Ini
            </h2>
            <p className="text-xs leading-snug text-text-muted">
              {formattedDate
                ? `Diperbarui ${formattedDate} · per kg`
                : "Harga harian akan ditampilkan di sini."}
              {board.source_location ? ` · ${board.source_location}` : ""}
            </p>
          </div>

          {visibleItems.length > 1 ? (
            <div className="flex shrink-0 items-center gap-1.5">
              <span
                aria-live="polite"
                className="mr-1 text-xs font-medium text-text-muted tabular-nums"
              >
                {currentIndex + 1} / {visibleItems.length}
              </span>
              <motion.button
                aria-label="Jenis bawang sebelumnya"
                className="grid size-8 cursor-pointer place-items-center rounded-full border border-border bg-surface-subtle text-text transition hover:border-primary/40 hover:text-primary"
                onClick={() => stepItem(-1)}
                type="button"
                whileTap={{ scale: 0.92 }}
              >
                <ArrowLeft aria-hidden="true" size={15} />
              </motion.button>
              <motion.button
                aria-label="Jenis bawang berikutnya"
                className="grid size-8 cursor-pointer place-items-center rounded-full border border-border bg-surface-subtle text-text transition hover:border-primary/40 hover:text-primary"
                onClick={() => stepItem(1)}
                type="button"
                whileTap={{ scale: 0.92 }}
              >
                <ArrowRight aria-hidden="true" size={15} />
              </motion.button>
            </div>
          ) : null}
        </div>

        {visibleItems.length > 1 ? (
          <div
            aria-label="Pilih jenis bawang merah"
            className="mb-4 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="tablist"
          >
            {visibleItems.map((item, index) => {
              const isSelected = index === currentIndex
              return (
                <button
                  aria-selected={isSelected}
                  className={`relative shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? "font-semibold text-primary-foreground"
                      : "border border-border bg-surface-subtle text-text-muted hover:border-primary/40 hover:text-text"
                  }`}
                  key={item.id}
                  onClick={() => selectItem(index)}
                  role="tab"
                  type="button"
                >
                  {isSelected ? (
                    <motion.span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-primary shadow-xs"
                      layoutId="onion-tab-pill"
                      transition={{
                        type: "spring",
                        stiffness: 360,
                        damping: 30,
                      }}
                    />
                  ) : null}
                  <span className="relative z-10">
                    {formatOnionTitle(item.name)}
                  </span>
                </button>
              )
            })}
          </div>
        ) : null}

        {activeItem ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            <div className="min-w-0 overflow-hidden rounded-2xl">
              <AnimatePresence custom={slideDirection} initial={false} mode="wait">
                <motion.article
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex h-full min-w-0 flex-col justify-between gap-3 rounded-2xl bg-price-card p-4 text-price-card-foreground sm:p-5 ${
                    visibleItems.length > 1
                      ? "touch-pan-y select-none cursor-grab active:cursor-grabbing"
                      : ""
                  }`}
                  custom={slideDirection}
                  drag={visibleItems.length > 1 ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.28}
                  exit={{ opacity: 0, x: slideDirection * -28 }}
                  initial={{ opacity: 0, x: slideDirection * 28 }}
                  key={activeItem.id}
                  onDragEnd={(_event, info) => {
                    if (info.offset.x < -45 || info.velocity.x < -300) {
                      stepItem(1)
                    } else if (info.offset.x > 45 || info.velocity.x > 300) {
                      stepItem(-1)
                    }
                  }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary-soft-foreground">
                      #{currentIndex + 1} dari {visibleItems.length}
                    </span>
                    <span className="text-[11px] font-medium text-price-card-foreground/70">
                      Harga Pasar /kg
                    </span>
                  </div>
                  <h3 className="text-base leading-snug font-semibold tracking-tight sm:text-lg">
                    {formatOnionTitle(activeItem.name)}
                  </h3>
                </div>

                <div className="space-y-1">
                  <p className="text-2xl leading-tight font-bold tracking-tight tabular-nums sm:text-[1.75rem]">
                    {formatPriceRange(activeItem.priceMin, activeItem.priceMax)}
                    <span className="ml-1 text-xs font-medium opacity-70">
                      /kg
                    </span>
                  </p>
                  <p className={`text-xs font-semibold ${dailyMovementClass}`}>
                    {dailyMovement}
                  </p>
                </div>

                <div className="space-y-1 border-t border-price-card-foreground/12 pt-3 text-xs text-price-card-foreground/75 tabular-nums">
                  <p>
                    Kemarin:{" "}
                    <strong className="font-semibold text-price-card-foreground">
                      {activeItem.previousPriceMin === null ||
                      activeItem.previousPriceMax === null
                        ? "—"
                        : formatPriceRange(
                            activeItem.previousPriceMin,
                            activeItem.previousPriceMax
                          )}
                    </strong>
                  </p>
                  {chartData.length > 1 ? (
                    <p>
                      Rentang rata-rata {chartData.length} hari:{" "}
                      <strong className="font-semibold text-price-card-foreground">
                        {formatPrice(minAvg)} – {formatPrice(maxAvg)}
                      </strong>
                    </p>
                  ) : null}
                </div>
              </motion.article>
              </AnimatePresence>
            </div>

            <Card
              className="min-w-0 border-border bg-surface-subtle text-text shadow-none"
              size="sm"
            >
              <CardHeader className="pb-1">
                <CardTitle className="text-sm font-semibold text-text sm:text-base">
                  Tren {formatOnionTitle(activeItem.name)}
                </CardTitle>
                <CardDescription className="text-xs text-text-muted">
                  {periodRangeLabel}
                </CardDescription>
              </CardHeader>

              <CardContent className="pt-1 pb-2">
                <ChartContainer
                  className="aspect-auto h-[155px] w-full sm:h-[175px]"
                  config={chartConfig}
                >
                  <LineChart
                    accessibilityLayer
                    data={chartData}
                    key={activeItem.id}
                    margin={{
                      top: 10,
                      left: 12,
                      right: 12,
                      bottom: 0,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      axisLine={false}
                      dataKey="shortDate"
                      interval="preserveStartEnd"
                      minTickGap={8}
                      tickLine={false}
                      tickMargin={8}
                    />
                    <YAxis
                      domain={["dataMin - 1000", "dataMax + 1000"]}
                      hide
                    />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          formatter={(value, _name, item) => {
                            const point = item?.payload as
                              | OnionChartPoint
                              | undefined
                            return (
                              <div className="flex flex-col gap-0.5">
                                <span className="font-mono font-semibold text-text tabular-nums">
                                  {formatPrice(Number(value))}/kg
                                </span>
                                {point?.rangeLabel ? (
                                  <span className="text-[11px] text-text-muted tabular-nums">
                                    Rentang: {point.rangeLabel}
                                  </span>
                                ) : null}
                              </div>
                            )
                          }}
                          labelFormatter={(_label, payload) => {
                            const point = payload?.[0]?.payload as
                              | OnionChartPoint
                              | undefined
                            return point?.fullDate ?? ""
                          }}
                        />
                      }
                      cursor={false}
                    />
                    <Line
                      activeDot={{ r: 5 }}
                      animationDuration={650}
                      animationEasing="ease-out"
                      dataKey="avgPrice"
                      dot={{
                        r: 3,
                        fill: "var(--color-avgPrice)",
                        strokeWidth: 0,
                      }}
                      isAnimationActive={!prefersReducedMotion}
                      stroke="var(--color-avgPrice)"
                      strokeWidth={2.5}
                      type="natural"
                    />
                  </LineChart>
                </ChartContainer>
              </CardContent>

              <CardFooter className="flex-col items-start gap-1 pt-0 text-xs">
                <div className="flex items-center gap-1.5 leading-none font-medium text-text">
                  {chartData.length > 1 ? (
                    <>
                      {periodChangePct > 0 ? (
                        <>
                          <span>
                            Naik{" "}
                            {Math.abs(periodChangePct).toLocaleString("id-ID", {
                              maximumFractionDigits: 1,
                            })}
                            % dalam {chartData.length} hari terakhir
                          </span>
                          <TrendingUp
                            aria-hidden="true"
                            className="size-3.5 text-trend-up"
                          />
                        </>
                      ) : periodChangePct < 0 ? (
                        <>
                          <span>
                            Turun{" "}
                            {Math.abs(periodChangePct).toLocaleString("id-ID", {
                              maximumFractionDigits: 1,
                            })}
                            % dalam {chartData.length} hari terakhir
                          </span>
                          <TrendingDown
                            aria-hidden="true"
                            className="size-3.5 text-trend-down"
                          />
                        </>
                      ) : (
                        <>
                          <span>
                            Stabil dalam {chartData.length} hari terakhir
                          </span>
                          <Minus
                            aria-hidden="true"
                            className="size-3.5 text-text-muted"
                          />
                        </>
                      )}
                    </>
                  ) : (
                    <span>Data harga terbaru</span>
                  )}
                </div>
                <div className="leading-none text-text-muted">
                  Rata-rata harga harian per kg
                </div>
              </CardFooter>
            </Card>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-border bg-surface-subtle px-4 py-6 text-center text-xs text-text-muted sm:text-sm">
            Harga belum diterbitkan. Silakan periksa kembali nanti.
          </p>
        )}
      </section>
    </MotionFadeIn>
  )
}
