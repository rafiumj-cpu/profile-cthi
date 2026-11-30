import Link from "next/link"
import { ArrowRight } from "lucide-react"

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
      className="mx-auto w-full max-w-[1600px] scroll-mt-24 px-5 pb-12 sm:px-8 sm:pb-16 lg:px-16"
      id={id}
    >
      <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[radial-gradient(ellipse_at_100%_0%,rgb(152_207_147/30%),transparent_50%),#04430f] p-7 text-white sm:p-10 md:flex-row md:items-center lg:p-14">
        <div className="flex max-w-2xl flex-col gap-3">
          <p className="text-xs font-semibold tracking-[0.17em] text-[#98cf93] uppercase">
            {eyebrow}
          </p>
          <h2 className="text-2xl leading-tight font-semibold tracking-tight sm:text-3xl lg:text-5xl">
            {title}
          </h2>
        </div>
        <Link
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2.5 rounded-full bg-[#dff4dc] px-6 py-3 text-sm font-semibold text-[#06260c] transition hover:-translate-y-0.5 hover:bg-[#c9ecc5]"
          href={ctaHref}
        >
          {ctaLabel} <ArrowRight aria-hidden="true" size={18} />
        </Link>
      </div>
    </section>
  )
}
