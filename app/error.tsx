"use client"

import Link from "next/link"
import { useEffect } from "react"

import { Button } from "@/components/ui/button"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("Application error boundary caught:", error)
  }, [error])

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-2xl flex-col items-center justify-center gap-5 px-6 py-20 text-center font-outfit">
      <p className="text-sm font-medium tracking-[0.18em] text-primary uppercase">
        Terjadi Kesalahan
      </p>
      <h1 className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">
        Halaman tidak dapat dimuat
      </h1>
      <p className="max-w-lg text-muted-foreground">
        Mohon maaf, terjadi gangguan saat memuat data. Silakan coba lagi atau
        kembali ke beranda.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={reset} type="button">
          Coba lagi
        </Button>
        <Button
          nativeButton={false}
          render={<Link href="/" />}
          variant="outline"
        >
          Kembali ke Beranda
        </Button>
      </div>
    </main>
  )
}
