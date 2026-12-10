import Image from "next/image"
import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import { ArrowRight, Calendar, MapPin, Pin, Tag } from "lucide-react"

export type ShowcaseItem = {
  id: string
  href: string
  title: string
  imageUrl: string | null
  imageAlt: string
  dateTime: string | null
  metaLabel: string | null
  metaType: "location" | "category"
  excerpt?: string | null
  isPinned?: boolean
}

export type ShowcaseCta = {
  href: string
  label: string
}

const rightRowGridClass =
  "grid grid-cols-[7.25rem_minmax(0,1fr)] items-stretch gap-2.5 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-3"

function formatDate(dateTime: string, month: "short" | "long") {
  const value = /^\d{4}-\d{2}-\d{2}$/.test(dateTime)
    ? new Date(`${dateTime}T00:00:00`)
    : new Date(dateTime)
  return value.toLocaleDateString("id-ID", {
    day: "numeric",
    month,
    year: "numeric",
  })
}

function MetaIcon({
  type,
  className = "size-3.5 shrink-0 text-primary",
}: {
  type: ShowcaseItem["metaType"]
  className?: string
}) {
  const Icon: LucideIcon = type === "location" ? MapPin : Tag
  return <Icon aria-hidden="true" className={className} />
}

function ImageFallback({
  icon: Icon,
  label,
  compact = false,
}: {
  icon: LucideIcon
  label: string
  compact?: boolean
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-hero-from via-hero-via to-hero-to p-3 text-center text-hero-foreground">
      <Icon aria-hidden="true" size={compact ? 18 : 28} />
      {compact ? null : (
        <span className="text-xs font-semibold tracking-wide uppercase">
          {label}
        </span>
      )}
    </div>
  )
}

function FeaturedCard({
  item,
  ctaLabel,
  fallbackIcon,
  fallbackLabel,
}: {
  item: ShowcaseItem
  ctaLabel: string
  fallbackIcon: LucideIcon
  fallbackLabel: string
}) {
  return (
    <article className="group relative flex h-full min-h-[19rem] flex-col justify-between overflow-hidden rounded-[22px] border border-border bg-surface-subtle transition duration-200 hover:border-primary/40 hover:shadow-card-hover sm:min-h-[22rem] lg:min-h-[23.5rem]">
      <div className="absolute inset-0">
        {item.imageUrl ? (
          <Image
            alt=""
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            fill
            sizes="(max-width: 1024px) 100vw, 52vw"
            src={item.imageUrl}
          />
        ) : (
          <ImageFallback icon={fallbackIcon} label={fallbackLabel} />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-scrim-dark/75 via-scrim-dark/20 via-45% to-transparent"
        />
      </div>

      <div className="relative z-10 p-4 sm:p-5 lg:p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-hero-border bg-scrim-dark/65 px-3 py-1 text-xs font-medium text-hero-foreground backdrop-blur-sm">
          {item.isPinned ? (
            <Pin aria-hidden="true" className="size-3 text-hero-eyebrow" />
          ) : null}
          Sorotan Utama
        </span>
      </div>

      <div className="relative z-10 mt-auto flex flex-col gap-2.5 p-4 pt-10 sm:p-6 lg:p-7">
        {item.dateTime || item.metaLabel ? (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-hero-foreground/90 sm:text-sm">
            {item.dateTime ? (
              <time
                className="inline-flex items-center gap-1.5"
                dateTime={item.dateTime}
              >
                <Calendar aria-hidden="true" className="size-3.5" />
                {formatDate(item.dateTime, "short")}
              </time>
            ) : null}
            {item.dateTime && item.metaLabel ? (
              <span aria-hidden="true" className="text-hero-foreground/60">
                •
              </span>
            ) : null}
            {item.metaLabel ? (
              <span className="inline-flex min-w-0 items-center gap-1">
                <MetaIcon
                  className="size-3.5 shrink-0 text-hero-eyebrow"
                  type={item.metaType}
                />
                <span className="line-clamp-1">{item.metaLabel}</span>
              </span>
            ) : null}
          </div>
        ) : null}

        <h3 className="line-clamp-2 text-xl leading-snug font-semibold tracking-tight text-hero-foreground sm:text-2xl lg:text-[1.65rem]">
          <Link className="after:absolute after:inset-0" href={item.href}>
            {item.title}
          </Link>
        </h3>

        <span className="mt-1 inline-flex w-fit items-center gap-2 rounded-full bg-hero-cta-bg px-4 py-2 text-xs font-semibold text-hero-cta-foreground shadow-sm transition-all group-hover:gap-3 group-hover:bg-hero-cta-hover sm:px-5 sm:py-2.5 sm:text-sm">
          {ctaLabel}
          <ArrowRight aria-hidden="true" className="size-4" />
        </span>
      </div>
    </article>
  )
}

function SideListRow({
  item,
  fallbackIcon,
  fallbackLabel,
}: {
  item: ShowcaseItem
  fallbackIcon: LucideIcon
  fallbackLabel: string
}) {
  return (
    <article className={`group relative ${rightRowGridClass}`}>
      <div className="relative min-h-[5.75rem] overflow-hidden rounded-2xl border border-border bg-surface-subtle sm:min-h-[6.5rem]">
        {item.imageUrl ? (
          <Image
            alt=""
            className="object-cover transition-transform duration-300 group-hover:scale-[1.05]"
            fill
            sizes="152px"
            src={item.imageUrl}
          />
        ) : (
          <ImageFallback compact icon={fallbackIcon} label={fallbackLabel} />
        )}
        {item.isPinned ? (
          <span className="absolute top-1.5 left-1.5 inline-flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
            <Pin aria-label="Pilihan" className="size-3" />
          </span>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-1 rounded-2xl border border-border bg-surface px-3.5 py-2.5 transition duration-200 group-hover:border-primary/35 group-hover:shadow-card-hover sm:px-4 sm:py-3">
        <h3 className="line-clamp-2 text-sm leading-snug font-semibold text-text transition-colors group-hover:text-primary sm:text-[0.95rem]">
          {/* Stretched link keeps the whole row clickable with a single accessible link. */}
          <Link className="after:absolute after:inset-0" href={item.href}>
            {item.title}
          </Link>
        </h3>
        {item.metaLabel ? (
          <p className="inline-flex min-w-0 items-center gap-1.5 text-xs text-text-muted">
            <MetaIcon type={item.metaType} />
            <span className="line-clamp-1">{item.metaLabel}</span>
          </p>
        ) : item.dateTime ? (
          <time
            className="inline-flex items-center gap-1.5 text-xs text-text-muted"
            dateTime={item.dateTime}
          >
            <Calendar aria-hidden="true" className="size-3.5 text-primary" />
            {formatDate(item.dateTime, "short")}
          </time>
        ) : null}
      </div>
    </article>
  )
}

function PhotoPreviewTile({
  item,
  fallbackIcon,
  fallbackLabel,
}: {
  item: ShowcaseItem
  fallbackIcon: LucideIcon
  fallbackLabel: string
}) {
  return (
    <Link
      aria-label={item.title}
      className="group relative block min-h-[5.75rem] overflow-hidden rounded-2xl border border-border bg-surface-subtle sm:min-h-[6.5rem]"
      href={item.href}
    >
      {item.imageUrl ? (
        <Image
          alt=""
          className="object-cover transition-transform duration-300 group-hover:scale-[1.05]"
          fill
          sizes="152px"
          src={item.imageUrl}
        />
      ) : (
        <ImageFallback compact icon={fallbackIcon} label={fallbackLabel} />
      )}
      {item.isPinned ? (
        <span className="absolute top-1.5 left-1.5 inline-flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
          <Pin aria-label="Pilihan" className="size-3" />
        </span>
      ) : null}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end bg-gradient-to-t from-scrim-dark/70 via-scrim-dark/25 to-transparent p-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <span className="line-clamp-1 text-[11px] font-medium text-hero-foreground">
          {item.title}
        </span>
      </div>
    </Link>
  )
}

function CtaCard({
  cta,
  className = "",
}: {
  cta: ShowcaseCta
  className?: string
}) {
  return (
    <Link
      className={`group relative flex min-h-[5.75rem] items-center overflow-hidden rounded-2xl border border-hero-border bg-gradient-to-br from-hero-from via-hero-via to-hero-to px-4 py-3.5 text-hero-foreground transition duration-200 hover:brightness-110 sm:min-h-[6.5rem] sm:px-5 sm:py-4 ${className}`}
      href={cta.href}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-8 -right-8 size-28 rounded-full bg-hero-glow-soft blur-2xl"
      />
      <span className="relative text-base leading-snug font-semibold tracking-tight sm:text-lg">
        {cta.label}
        <ArrowRight
          aria-hidden="true"
          className="ml-1.5 inline size-4 align-middle transition-transform group-hover:translate-x-1"
        />
      </span>
    </Link>
  )
}

export function FeaturedShowcase({
  items,
  featuredCtaLabel,
  cta,
  fallbackIcon,
  fallbackLabel,
}: {
  items: ShowcaseItem[]
  featuredCtaLabel: string
  cta: ShowcaseCta
  fallbackIcon: LucideIcon
  fallbackLabel: string
}) {
  const [featured, second, third, fourth] = items
  if (!featured) return null

  return (
    <div className="grid gap-3.5 sm:gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-stretch">
      <FeaturedCard
        ctaLabel={featuredCtaLabel}
        fallbackIcon={fallbackIcon}
        fallbackLabel={fallbackLabel}
        item={featured}
      />
      <div className="grid gap-3 sm:gap-3.5 lg:h-full lg:auto-rows-fr">
        {second ? (
          <SideListRow
            fallbackIcon={fallbackIcon}
            fallbackLabel={fallbackLabel}
            item={second}
          />
        ) : null}
        {third ? (
          <SideListRow
            fallbackIcon={fallbackIcon}
            fallbackLabel={fallbackLabel}
            item={third}
          />
        ) : null}
        {fourth ? (
          <div className={rightRowGridClass}>
            <PhotoPreviewTile
              fallbackIcon={fallbackIcon}
              fallbackLabel={fallbackLabel}
              item={fourth}
            />
            <CtaCard cta={cta} />
          </div>
        ) : (
          <CtaCard cta={cta} />
        )}
      </div>
    </div>
  )
}
