import { ActivityForm } from "../_components/activity-form"
import { requireStaff } from "@/lib/auth"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export default async function NewActivityPage() {
  await requireStaff()
  const supabase = await createSupabaseServerClient()
  const { data: products, error } = await supabase
    .from("products")
    .select("id,name")
    .is("deleted_at", null)
    .order("name")

  if (error) {
    console.error("Failed to load products for new activity", error)
    throw new Error("Daftar produk tidak dapat dimuat.")
  }

  return (
    <section className="space-y-8">
      <header>
        <h1 className="font-heading text-2xl font-semibold">Kegiatan baru</h1>
        <p className="mt-1 text-muted-foreground">
          Tambahkan dokumentasi kegiatan dan foto galeri.
        </p>
      </header>
      <ActivityForm coverPath="" photos={[]} products={products} />
    </section>
  )
}
