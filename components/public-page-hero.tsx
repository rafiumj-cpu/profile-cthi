import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { MotionFadeIn } from "@/components/motion"

export function PublicPageHero({
  backHref,
  backLabel = "Kembali ke Beranda",
  eyebrow,
  title,
  description,
  badges,
  aside,
}: {
  backHref: string
  backLabel?: string
  eyebrow: string
  title: string
  description?: string | null
  badges?: string[]
  aside?: React.ReactNode
}) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-2.5 sm:px-6 sm:pt-3 lg:px-8">
      <section className="relative isolate overflow-hidden rounded-3xl border border-hero-border bg-gradient-to-br from-hero-from via-hero-via to-hero-to text-hero-foreground shadow-hero sm:rounded-[30px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-hero-glow blur-3xl sm:size-96"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/3 size-64 rounded-full bg-hero-glow-soft blur-3xl"
        />

        <MotionFadeIn className="relative z-10 px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14" immediate y={12}>
          <div
            className={`grid grid-cols-1 gap-8 ${
              aside ? "lg:grid-cols-[1.25fr_auto] lg:items-end lg:gap-12" : ""
            }`}
          >
            <div className="flex flex-col items-start gap-4">
              <Link
                className="inline-flex items-center gap-2 rounded-full border border-hero-border bg-hero-foreground/10 px-4 py-1.5 text-xs font-medium text-hero-foreground/90 backdrop-blur-sm transition hover:bg-hero-foreground/20 hover:text-hero-foreground"
                href={backHref}
              >
                <ArrowLeft aria-hidden="true" size={14} />
                {backLabel}
              </Link>

              <p className="text-xs font-semibold tracking-[0.17em] text-hero-eyebrow uppercase">
                {eyebrow}
              </p>

              <h1 className="max-w-3xl text-3xl leading-[1.08] font-bold tracking-tight sm:text-4xl lg:text-5xl xl:text-[3.35rem]">
                {title}
              </h1>

              {description ? (
                <p className="max-w-2xl text-base leading-relaxed text-hero-foreground/85 sm:text-lg">
                  {description}
                </p>
              ) : null}

              {badges?.length ? (
                <div className="mt-1 flex flex-wrap gap-2">
                  {badges.map((badge) => (
                    <span
                      className="inline-flex items-center rounded-full border border-hero-border bg-hero-foreground/10 px-3.5 py-1.5 text-xs font-medium text-hero-eyebrow backdrop-blur-sm"
                      key={badge}
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            {aside ? <div className="shrink-0">{aside}</div> : null}
          </div>
        </MotionFadeIn>
      </section>
    </div>
  )
}
