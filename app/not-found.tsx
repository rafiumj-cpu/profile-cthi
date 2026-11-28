import Link from "next/link"
import type { Metadata } from "next"

import { PublicHeader } from "@/components/public-header"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan | CompCTHI",
  description: "Halaman yang Anda cari tidak tersedia atau sudah dipindahkan.",
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <PublicHeader companyName="CompCTHI" />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-5 px-6 py-20 text-center">
        <p className="text-sm font-medium tracking-[0.18em] text-primary uppercase">
          Error 404
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight md:text-5xl">
          Halaman tidak ditemukan
        </h1>
        <p className="max-w-xl text-muted-foreground">
          Tautan mungkin sudah berubah atau halaman yang Anda cari tidak
          tersedia. Kembali ke beranda untuk melanjutkan.
        </p>
        <Button nativeButton={false} render={<Link href="/" />}>
          Kembali ke Beranda
        </Button>
      </main>
      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} CompCTHI
      </footer>
    </div>
  )
}
