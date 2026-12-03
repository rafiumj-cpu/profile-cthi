"use client"

import Link from "next/link"
import { useEffect } from "react"

import { Button } from "@/components/ui/button"

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("Admin error boundary caught:", error)
  }, [error])

  return (
    <section className="mx-auto flex max-w-xl flex-col items-center justify-center gap-4 rounded-2xl border bg-card px-6 py-14 text-center">
      <p className="text-sm font-medium text-destructive">
        Gagal memuat halaman admin
      </p>
      <h1 className="font-heading text-2xl font-semibold">
        Terjadi kesalahan saat memproses data
      </h1>
      <p className="text-sm text-muted-foreground">
        {error.message || "Silakan coba muat ulang halaman ini."}
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Button onClick={reset} type="button">
          Coba lagi
        </Button>
        <Button
          nativeButton={false}
          render={<Link href="/staffcthi" />}
          variant="outline"
        >
          Kembali ke Dashboard
        </Button>
      </div>
    </section>
  )
}
