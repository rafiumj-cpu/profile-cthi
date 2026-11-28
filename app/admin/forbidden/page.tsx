import Link from "next/link"

import { Button } from "@/components/ui/button"

export default function ForbiddenPage() {
  return (
    <main className="relative isolate flex min-h-svh flex-col items-center justify-center gap-4 overflow-hidden bg-[radial-gradient(ellipse_at_10%_10%,rgb(152_207_147/22%),transparent_34%),radial-gradient(ellipse_at_92%_88%,rgb(4_67_15/12%),transparent_36%),#f6f8f5] p-6 text-center font-outfit dark:bg-[radial-gradient(ellipse_at_10%_10%,rgb(152_207_147/12%),transparent_34%),#0c110e] [&>*]:relative [&>*]:z-[1]">
      <p className="text-sm font-medium text-muted-foreground">403</p>
      <h1 className="font-heading text-2xl font-semibold">Akses ditolak</h1>
      <p className="max-w-md text-muted-foreground">
        Halaman ini hanya dapat diakses oleh super admin.
      </p>
      <Button nativeButton={false} render={<Link href="/admin" />}>
        Kembali ke dashboard
      </Button>
    </main>
  )
}
