import { ArticleForm } from "../_components/article-form"
import { requireStaff } from "@/lib/auth"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export default async function NewArticlePage() {
  await requireStaff()
  const supabase = await createSupabaseServerClient()
  const [
    { data: categories, error: categoriesError },
    { data: tags, error: tagsError },
    { data: products, error: productsError },
  ] = await Promise.all([
    supabase.from("categories").select("id,name").order("name"),
    supabase.from("tags").select("id,name").order("name"),
    supabase
      .from("products")
      .select("id,name")
      .is("deleted_at", null)
      .order("name"),
  ])

  if (categoriesError) {
    console.error("Failed to load article categories", categoriesError)
    throw new Error("Kategori artikel tidak dapat dimuat.")
  }
  if (tagsError) {
    console.error("Failed to load article tags", tagsError)
    throw new Error("Tag artikel tidak dapat dimuat.")
  }
  if (productsError) {
    console.error("Failed to load products for article form", productsError)
    throw new Error("Daftar produk tidak dapat dimuat.")
  }

  return (
    <section className="space-y-8">
      <header>
        <h1 className="font-heading text-2xl font-semibold">Artikel baru</h1>
        <p className="mt-1 text-muted-foreground">
          Tulis dan publikasikan artikel edukasi.
        </p>
      </header>
      <ArticleForm categories={categories} products={products} tags={tags} />
    </section>
  )
}
