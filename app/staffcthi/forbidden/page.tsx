import Link from "next/link"

import { Button } from "@/components/ui/button"

export default function ForbiddenPage() {
  return (
    <main className="auth-backdrop relative isolate flex min-h-svh flex-col items-center justify-center gap-4 overflow-hidden p-6 text-center font-outfit [&>*]:relative [&>*]:z-[1]">
      <p className="text-sm font-medium text-muted-foreground">403</p>
      <h1 className="font-heading text-2xl font-semibold">Akses ditolak</h1>
      <p className="max-w-md text-muted-foreground">
        Halaman ini hanya dapat diakses oleh super admin.
      </p>
      <Button nativeButton={false} render={<Link href="/staffcthi" />}>
        Kembali ke dashboard
      </Button>
    </main>
  )
}
