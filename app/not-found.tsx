import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft } from "lucide-react"

import { PublicFooter } from "@/components/public-footer"
import { PublicHeader } from "@/components/public-header"

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan | CompCTHI",
  description:
    "Halaman yang Anda cari tidak tersedia atau sudah dipindahkan.",
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-bg font-outfit text-base leading-relaxed text-text antialiased">
      <PublicHeader companyName="CompCTHI" />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-5 px-6 py-20 text-center">
        <p className="rounded-full bg-primary-soft px-4 py-1 text-xs font-semibold tracking-[0.17em] text-primary-soft-foreground uppercase">
          Error 404
        </p>
        <h1 className="text-3xl leading-[1.1] font-bold tracking-tight sm:text-4xl md:text-5xl">
          Halaman tidak ditemukan
        </h1>
        <p className="max-w-xl text-text-muted">
          Tautan mungkin sudah berubah atau halaman yang Anda cari tidak
          tersedia. Kembali ke beranda untuk melanjutkan.
        </p>
        <Link
          className="mt-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-primary-hover"
          href="/"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Kembali ke Beranda
        </Link>
      </main>
      <PublicFooter companyName="CompCTHI" />
    </div>
  )
}
