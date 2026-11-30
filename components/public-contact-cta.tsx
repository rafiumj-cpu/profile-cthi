import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { MotionFadeIn } from "@/components/motion"

export function PublicContactCta({
  id,
  eyebrow = "Mari bertumbuh bersama",
  title = "Punya pertanyaan atau ingin bekerja sama dengan CTHI?",
  ctaLabel = "Hubungi Kami",
  ctaHref = "/kontak",
}: {
  id?: string
  eyebrow?: string
  title?: string
  ctaLabel?: string
  ctaHref?: string
}) {
  return (
    <section
      className="mx-auto w-full max-w-7xl scroll-mt-20 px-4 pb-10 sm:px-6 sm:pb-12 lg:px-8"
      id={id}
    >
      <MotionFadeIn className="cta-banner-bg flex flex-col items-start justify-between gap-5 rounded-2xl p-6 text-hero-foreground sm:rounded-3xl sm:p-8 md:flex-row md:items-center lg:p-10">
        <div className="flex max-w-2xl flex-col gap-2.5">
          <p className="text-xs font-semibold tracking-[0.16em] text-hero-eyebrow uppercase">
            {eyebrow}
          </p>
          <h2 className="text-xl leading-tight font-semibold tracking-tight sm:text-2xl lg:text-3xl">
            {title}
          </h2>
        </div>
        <Link
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-hero-cta-bg px-5 py-2.5 text-sm font-semibold text-hero-cta-foreground transition hover:-translate-y-0.5 hover:bg-hero-cta-hover"
          href={ctaHref}
        >
          {ctaLabel} <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </MotionFadeIn>
    </section>
  )
}
