import { notFound } from "next/navigation"
import { z } from "zod"

import { ProductForm, type ProductFormValue } from "../_components/product-form"
import { requireStaff } from "@/lib/auth"
import { parseProductVariants } from "@/lib/product-variants"
import { createSupabaseServerClient } from "@/lib/supabase/server"

const productStatusSchema = z.enum(["draft", "published"])

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireStaff()
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()

  const supabase = await createSupabaseServerClient()
  const [
    { data: product, error: productError },
    { data: articles, error: articlesError },
    { data: links, error: linksError },
    { data: testimonials, error: testimonialsError },
  ] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id,name,slug,summary,description,image_url,price,variants,is_pinned,is_preorder,preorder_days,order_url,status"
      )
      .eq("id", id)
      .is("deleted_at", null)
      .maybeSingle(),
    supabase
      .from("articles")
      .select("id,title")
      .is("deleted_at", null)
      .order("title"),
    supabase.from("article_products").select("article_id").eq("product_id", id),
    supabase
      .from("product_testimonials")
      .select("id,image_url,video_url,sort_order")
      .eq("product_id", id)
      .order("sort_order"),
  ])

  if (productError) {
    console.error("Failed to load product for editing", productError)
    throw new Error("Produk tidak dapat dimuat.")
  }
  if (articlesError) {
    console.error("Failed to load articles for product form", articlesError)
    throw new Error("Daftar artikel tidak dapat dimuat.")
  }
  if (linksError) {
    console.error("Failed to load product article links", linksError)
    throw new Error("Relasi artikel produk tidak dapat dimuat.")
  }
  if (testimonialsError) {
    console.error("Failed to load product testimonials", testimonialsError)
    throw new Error("Testimoni produk tidak dapat dimuat.")
  }
  if (!product) notFound()

  const status = productStatusSchema.safeParse(product.status)
  if (!status.success) {
    console.error("Stored product status is invalid", status.error)
    throw new Error("Status produk tidak valid.")
  }

  const formProduct: ProductFormValue = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    summary: product.summary ?? "",
    description: product.description ?? "",
    image_url: product.image_url,
    price: product.price,
    variants: parseProductVariants(product.variants),
    is_pinned: Boolean(product.is_pinned),
    is_preorder: Boolean(product.is_preorder),
    preorder_days: product.preorder_days ?? null,
    order_url: product.order_url,
    status: status.data,
    articleIds: links.map(({ article_id }) => article_id),
    testimonials,
  }

  return (
    <section className="space-y-8">
      <header>
        <h1 className="font-heading text-2xl font-semibold">Ubah produk</h1>
        <p className="mt-1 text-muted-foreground">
          Perbarui informasi katalog, pemesanan, artikel, dan testimoni.
        </p>
      </header>
      <ProductForm articles={articles} product={formProduct} />
    </section>
  )
}
