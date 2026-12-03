import { TaxonomyManager } from "./_components/taxonomy-manager"
import { requireStaff } from "@/lib/auth"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export default async function AdminCategoriesPage() {
  await requireStaff()
  const supabase = await createSupabaseServerClient()
  const [
    { data: categories, error: categoriesError },
    { data: tags, error: tagsError },
  ] = await Promise.all([
    supabase.from("categories").select("id,name,slug").order("name"),
    supabase.from("tags").select("id,name,slug").order("name"),
  ])

  if (categoriesError) {
    console.error("Failed to load categories", categoriesError)
    throw new Error("Kategori tidak dapat dimuat.")
  }
  if (tagsError) {
    console.error("Failed to load tags", tagsError)
    throw new Error("Tag tidak dapat dimuat.")
  }

  return (
    <section className="space-y-8">
      <header>
        <h1 className="font-heading text-2xl font-semibold">Kategori &amp; Tag</h1>
        <p className="mt-1 text-muted-foreground">
          Kelola pengelompokan artikel edukasi.
        </p>
      </header>
      <TaxonomyManager categories={categories} tags={tags} />
    </section>
  )
}
