import { notFound } from "next/navigation"
import { ArticleForm, type ArticleFormValue } from "../_components/article-form"
import { isArticleDocument } from "@/lib/article-content"
import { requireStaff } from "@/lib/auth"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { z } from "zod"

const articleStatusSchema = z.enum(["draft", "published", "archived"])

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireStaff()
  const { id } = await params
  if (!z.uuid().safeParse(id).success) {
    notFound()
  }

  const supabase = await createSupabaseServerClient()
  const [
    { data: article, error: articleError },
    { data: categories, error: categoriesError },
    { data: tags, error: tagsError },
    { data: products, error: productsError },
  ] = await Promise.all([
    supabase
      .from("articles")
      .select(
        "id,title,slug,excerpt,content,cover_url,category_id,status,is_pinned,published_at,meta_title,meta_description"
      )
      .eq("id", id)
      .is("deleted_at", null)
      .maybeSingle(),
    supabase.from("categories").select("id,name").order("name"),
    supabase.from("tags").select("id,name").order("name"),
    supabase
      .from("products")
      .select("id,name")
      .is("deleted_at", null)
      .order("name"),
  ])

  if (articleError) {
    console.error("Failed to load article for editing", articleError)
    throw new Error("Artikel tidak dapat dimuat.")
  }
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
  if (!article) {
    notFound()
  }

  if (!isArticleDocument(article.content)) {
    console.error("Stored article content is invalid")
    throw new Error("Konten artikel tidak valid.")
  }
  const status = articleStatusSchema.safeParse(article.status)
  if (!status.success) {
    console.error("Stored article status is invalid", status.error)
    throw new Error("Status artikel tidak valid.")
  }

  const { data: articleTags, error: articleTagsError } = await supabase
    .from("article_tags")
    .select("tag_id")
    .eq("article_id", id)

  if (articleTagsError) {
    console.error("Failed to load article tag assignments", articleTagsError)
    throw new Error("Tag artikel tidak dapat dimuat.")
  }

  const { data: articleProducts, error: articleProductsError } = await supabase
    .from("article_products")
    .select("product_id")
    .eq("article_id", id)

  if (articleProductsError) {
    console.error(
      "Failed to load article product assignments",
      articleProductsError
    )
    throw new Error("Relasi produk artikel tidak dapat dimuat.")
  }

  const formArticle: ArticleFormValue = {
    ...article,
    excerpt: article.excerpt ?? "",
    content: article.content,
    category_id: article.category_id,
    status: status.data,
    meta_title: article.meta_title ?? "",
    meta_description: article.meta_description ?? "",
    tagIds: articleTags.map(({ tag_id }) => tag_id),
    productIds: articleProducts.map(({ product_id }) => product_id),
  }

  return (
    <section className="space-y-8">
      <header>
        <h1 className="font-heading text-2xl font-semibold">Ubah artikel</h1>
        <p className="mt-1 text-muted-foreground">
          Perbarui konten, pengaturan publikasi, dan metadata artikel.
        </p>
      </header>
      <ArticleForm
        article={formArticle}
        categories={categories}
        products={products}
        tags={tags}
      />
    </section>
  )
}
