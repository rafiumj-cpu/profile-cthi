import { ProductForm } from "../_components/product-form"
import { requireStaff } from "@/lib/auth"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export default async function NewProductPage() {
  await requireStaff()
  const supabase = await createSupabaseServerClient()
  const { data: articles, error } = await supabase
    .from("articles")
    .select("id,title")
    .is("deleted_at", null)
    .order("title")

  if (error) {
    console.error("Failed to load articles for product form", error)
    throw new Error("Daftar artikel tidak dapat dimuat.")
  }

  return (
    <section className="space-y-8">
      <header>
        <h1 className="font-heading text-2xl font-semibold">Produk baru</h1>
        <p className="mt-1 text-muted-foreground">
          Tambahkan detail produk dan hubungkan dengan artikel yang relevan.
        </p>
      </header>
      <ProductForm articles={articles} />
    </section>
  )
}
