"use server"

import { revalidatePath, updateTag } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import { requireStaff } from "@/lib/auth"
import { getSupabasePublicEnv } from "@/lib/env"
import { createSupabaseAdminClient } from "@/lib/supabase/admin"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export type ProductActionState = { message?: string; success?: boolean }

const productIdSchema = z.uuid()
const slugSchema = z
  .string()
  .trim()
  .max(180)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung."
  )
const productSchema = z.object({
  name: z.string().trim().min(1, "Nama produk wajib diisi.").max(200),
  slug: z.string().trim().max(220),
  summary: z.string().trim().max(500),
  description: z.string().trim().max(10000),
  price: z.preprocess(
    (value) =>
      typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value,
    z.number().int().safe().min(0).max(99999999999999)
  ),
  orderUrl: z.preprocess(
    (value) => (typeof value === "string" && !value.trim() ? null : value),
    z
      .url()
      .refine((value) => ["http:", "https:"].includes(new URL(value).protocol))
      .nullable()
  ),
  status: z.enum(["draft", "published"]),
  articleIds: z.array(z.uuid()).max(100),
})

const imageTypes = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const

class ProductActionError extends Error {}

function slugify(value: string) {
  return (
    value
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "produk"
  )
}

async function getUniqueSlug(value: string, productId?: string) {
  const admin = createSupabaseAdminClient()
  const baseSlug = slugify(value)

  for (let suffix = 1; suffix <= 1000; suffix += 1) {
    const candidate = suffix === 1 ? baseSlug : `${baseSlug}-${suffix}`
    const { data, error } = await admin
      .from("products")
      .select("id")
      .eq("slug", candidate)
      .maybeSingle()
    if (error) {
      console.error("Failed to check product slug uniqueness", error)
      throw new ProductActionError("Slug produk tidak dapat diverifikasi.")
    }
    if (!data || data.id === productId) return candidate
  }

  throw new ProductActionError("Tidak dapat membuat slug produk yang unik.")
}

async function getOptionalImage(formData: FormData) {
  const value = formData.get("image")
  if (value === null || typeof value === "string" || value.size === 0) {
    return null
  }
  if (
    !(value instanceof File) ||
    !Object.hasOwn(imageTypes, value.type) ||
    value.size > 5 * 1024 * 1024
  ) {
    throw new ProductActionError(
      "Pilih gambar JPG, PNG, atau WebP maksimal 5 MB."
    )
  }

  const signature = new Uint8Array(await value.slice(0, 12).arrayBuffer())
  const valid =
    (value.type === "image/jpeg" &&
      signature[0] === 0xff &&
      signature[1] === 0xd8 &&
      signature[2] === 0xff) ||
    (value.type === "image/png" &&
      signature[0] === 0x89 &&
      signature[1] === 0x50 &&
      signature[2] === 0x4e &&
      signature[3] === 0x47 &&
      signature[4] === 0x0d &&
      signature[5] === 0x0a &&
      signature[6] === 0x1a &&
      signature[7] === 0x0a) ||
    (value.type === "image/webp" &&
      String.fromCharCode(...signature.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...signature.slice(8, 12)) === "WEBP")
  if (!valid) {
    throw new ProductActionError("Isi file bukan gambar JPG, PNG, atau WebP.")
  }
  return value
}

function invalidateProducts(slug?: string) {
  updateTag("products")
  updateTag("articles")
  revalidatePath("/produk")
  revalidatePath("/admin/produk")
  revalidatePath("/artikel")
  if (slug) {
    revalidatePath(`/produk/${slug}`)
  }
}

export async function saveProduct(
  _previousState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  const staff = await requireStaff()
  const rawId = formData.get("productId")
  const productId = rawId === "" ? null : productIdSchema.safeParse(rawId)
  if (productId && !productId.success) {
    return { message: "ID produk tidak valid." }
  }

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    summary: formData.get("summary") ?? "",
    description: formData.get("description") ?? "",
    price: formData.get("price"),
    orderUrl: formData.get("orderUrl") ?? "",
    status: formData.get("status"),
    articleIds: formData.getAll("articleIds"),
  })
  if (!parsed.success) {
    return {
      message: parsed.error.issues[0]?.message ?? "Periksa kembali data produk.",
    }
  }

  const slugResult = parsed.data.slug
    ? slugSchema.safeParse(parsed.data.slug)
    : null
  if (slugResult && !slugResult.success) {
    return {
      message: slugResult.error.issues[0]?.message ?? "Slug tidak valid.",
    }
  }

  let imageFile: File | null
  try {
    imageFile = await getOptionalImage(formData)
  } catch (error) {
    if (error instanceof ProductActionError) {
      return { message: error.message }
    }
    throw error
  }

  const supabase = await createSupabaseServerClient()
  const currentProductId = productId?.success ? productId.data : undefined
  const { data: currentProduct, error: currentError } = currentProductId
    ? await supabase
        .from("products")
        .select("id,slug,image_url")
        .eq("id", currentProductId)
        .is("deleted_at", null)
        .maybeSingle()
    : { data: null, error: null }

  if (currentError) {
    console.error("Failed to load product before saving", currentError)
    return { message: "Data produk saat ini tidak dapat dibaca." }
  }
  if (currentProductId && !currentProduct) {
    return { message: "Produk tidak ditemukan." }
  }

  const articleIds = [...new Set(parsed.data.articleIds)]
  const { data: articles, error: articlesError } = articleIds.length
    ? await supabase
        .from("articles")
        .select("id")
        .in("id", articleIds)
        .is("deleted_at", null)
    : { data: [], error: null }
  if (articlesError) {
    console.error("Failed to validate linked product articles", articlesError)
    return { message: "Artikel terkait tidak dapat diverifikasi." }
  }
  if (articles.length !== articleIds.length) {
    return { message: "Salah satu artikel terkait tidak tersedia." }
  }

  let uploadedImage: { path: string; url: string } | null = null
  if (imageFile) {
    const extension = imageTypes[imageFile.type as keyof typeof imageTypes]
    const path = `products/${staff.id}/${crypto.randomUUID()}.${extension}`
    const { data, error } = await supabase.storage
      .from("media")
      .upload(path, imageFile, {
        cacheControl: "3600",
        contentType: imageFile.type,
        upsert: false,
      })
    if (error) {
      console.error("Failed to upload product image", error)
      return { message: "Gambar produk tidak dapat diunggah." }
    }
    const { data: publicUrl } = supabase.storage
      .from("media")
      .getPublicUrl(data.path)
    uploadedImage = { path: data.path, url: publicUrl.publicUrl }
  }

  let slug: string
  try {
    slug = await getUniqueSlug(
      slugResult?.success ? slugResult.data : parsed.data.name,
      currentProductId
    )
  } catch (error) {
    if (uploadedImage) {
      const { error: cleanupError } = await supabase.storage
        .from("media")
        .remove([uploadedImage.path])
      if (cleanupError) {
        console.error("Failed to clean up uploaded product image", cleanupError)
      }
    }
    if (error instanceof ProductActionError) {
      return { message: error.message }
    }
    throw error
  }

  const productPayload = {
    name: parsed.data.name,
    slug,
    summary: parsed.data.summary || null,
    description: parsed.data.description || null,
    image_url: uploadedImage?.url ?? currentProduct?.image_url ?? null,
    price: parsed.data.price,
    order_url: parsed.data.orderUrl,
    status: parsed.data.status,
    ...(!currentProduct ? { author_id: staff.id } : {}),
  }
  const savedProductResult = currentProductId
    ? await supabase
        .from("products")
        .update(productPayload)
        .eq("id", currentProductId)
        .select("id")
        .single()
    : await supabase
        .from("products")
        .insert(productPayload)
        .select("id")
        .single()

  if (savedProductResult.error) {
    console.error("Failed to save product", savedProductResult.error)
    if (uploadedImage) {
      const { error } = await supabase.storage
        .from("media")
        .remove([uploadedImage.path])
      if (error) console.error("Failed to clean up product image", error)
    }
    return { message: "Produk tidak dapat disimpan. Coba lagi." }
  }

  const savedProductId = savedProductResult.data.id
  const { error: relationsError } = await supabase.rpc(
    "replace_product_articles",
    {
      p_product_id: savedProductId,
      p_article_ids: articleIds,
    }
  )
  if (relationsError) {
    console.error("Failed to update product article links", relationsError)
    return {
      message: "Produk tersimpan, tetapi relasi artikel tidak dapat diperbarui.",
    }
  }

  invalidateProducts(currentProduct?.slug)
  if (uploadedImage && currentProduct?.image_url) {
    const oldPath = getProductStoragePath(currentProduct.image_url)
    if (oldPath) {
      const { error } = await supabase.storage.from("media").remove([oldPath])
      if (error) console.error("Failed to remove old product image", error)
    }
  }
  redirect("/admin/produk")
}

function getProductStoragePath(publicUrl: string | null) {
  if (!publicUrl) return null
  const parsed = z.url().safeParse(publicUrl)
  if (!parsed.success) return null
  const url = new URL(parsed.data)
  const { NEXT_PUBLIC_SUPABASE_URL } = getSupabasePublicEnv()
  const prefix = "/storage/v1/object/public/media/"
  if (
    url.origin !== new URL(NEXT_PUBLIC_SUPABASE_URL).origin ||
    !url.pathname.startsWith(prefix)
  ) {
    return null
  }
  const path = url.pathname.slice(prefix.length)
  return /^products\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(path)
    ? path
    : null
}

export async function deleteProduct(
  _previousState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  await requireStaff()
  const id = productIdSchema.safeParse(formData.get("productId"))
  if (!id.success) return { message: "ID produk tidak valid." }

  const supabase = await createSupabaseServerClient()
  const { data: product, error: readError } = await supabase
    .from("products")
    .select("slug,image_url")
    .eq("id", id.data)
    .is("deleted_at", null)
    .maybeSingle()
  if (readError) {
    console.error("Failed to load product before delete", readError)
    return { message: "Data produk tidak dapat dibaca." }
  }
  if (!product) return { message: "Produk tidak ditemukan." }

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id.data)
  if (error) {
    console.error("Failed to delete product", error)
    return { message: "Produk tidak dapat dihapus." }
  }

  invalidateProducts(product.slug)
  const imagePath = getProductStoragePath(product.image_url)
  if (imagePath) {
    const { error: storageError } = await supabase.storage
      .from("media")
      .remove([imagePath])
    if (storageError) {
      console.error("Failed to remove deleted product image", storageError)
      return {
        success: true,
        message: "Produk terhapus, tetapi gambarnya gagal dihapus dari Storage.",
      }
    }
  }
  return { success: true, message: "Produk berhasil dihapus." }
}
