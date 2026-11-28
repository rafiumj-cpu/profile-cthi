import { ActivityForm } from "@/components/activity-form"
import { requireStaff } from "@/lib/auth"

export default async function NewActivityPage() {
  await requireStaff()

  return (
    <section className="space-y-8">
      <header>
        <h1 className="font-heading text-2xl font-semibold">Kegiatan baru</h1>
        <p className="mt-1 text-muted-foreground">
          Tambahkan dokumentasi kegiatan dan foto galeri.
        </p>
      </header>
      <ActivityForm coverPath="" photos={[]} />
    </section>
  )
}
