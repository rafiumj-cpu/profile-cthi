"use server"

import { revalidatePath, updateTag } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import { requireStaff } from "@/lib/auth"
import {
  extractMediaStoragePath,
  getImageExtension,
  MediaValidationError,
  validateImageFile,
} from "@/lib/media"
import {
  MAX_PRODUCT_IMAGES,
  parseProductImages,
  serializeProductImages,
} from "@/lib/product-images"
import {
  productVariantListSchema,
  type ProductVariant,
} from "@/lib/product-variants"
import {
  getYouTubeVideoId,
  MAX_PRODUCT_TESTIMONIALS,
  type ProductTestimonial,
} from "@/lib/product-testimonials"
import { getUniqueSlug, SlugError, slugSchema } from "@/lib/slug"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export type ProductActionState = {
  message?: string
  productId?: string
  success?: boolean
  images?: string[]
  variants?: ProductVariant[]
  testimonials?: ProductTestimonial[]
}

const MAX_PINNED_PRODUCTS = 2
const productIdSchema = z.uuid()
const productImageListSchema = z
  .array(
    z
      .object({
        id: z.uuid(),
        url: z.string().trim().max(2048).optional(),
        path: z.string().trim().min(1).max(300).optional(),
      })
      .strict()
  )
  .max(
    MAX_PRODUCT_IMAGES,
    `Maksimal ${MAX_PRODUCT_IMAGES} foto untuk setiap produk.`
  )
const testimonialListSchema = z
  .array(
    z
      .object({
        id: z.uuid(),
        type: z.enum(["image", "youtube"]),
        path: z.string().trim().min(1).max(300).optional(),
        videoUrl: z.string().trim().max(2048).optional(),
      })
      .strict()
  )
  .max(
    MAX_PRODUCT_TESTIMONIALS,
    `Maksimal ${MAX_PRODUCT_TESTIMONIALS} testimoni untuk setiap produk.`
  )
  .superRefine((testimonials, context) => {
    const ids = new Set<string>()
    testimonials.forEach((testimonial, index) => {
      if (ids.has(testimonial.id)) {
        context.addIssue({
          code: "custom",
          message: "Data testimoni tidak valid.",
          path: [index, "id"],
        })
      }
      ids.add(testimonial.id)
      if (
        (testimonial.type === "image" && testimonial.videoUrl !== undefined) ||
        (testimonial.type === "youtube" && testimonial.path !== undefined)
      ) {
        context.addIssue({
          code: "custom",
          message: "Jenis media testimoni tidak sesuai.",
          path: [index],
        })
      }
    })
  })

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
  isPinned: z.boolean(),
  isPreorder: z.boolean(),
  preorderDays: z.preprocess(
    (value) => {
      if (typeof value === "string") {
        const trimmed = value.trim()
        if (!trimmed) return null
        if (/^\d+$/.test(trimmed)) return Number(trimmed)
      }
      return value
    },
    z
      .number({ message: "Durasi pre-order harus berupa angka hari." })
      .int("Durasi pre-order harus berupa bilangan bulat.")
      .min(1, "Durasi pre-order minimal 1 hari.")
      .max(365, "Durasi pre-order maksimal 365 hari.")
      .nullable()
  ),
  articleIds: z.array(z.uuid()).max(100),
  images: productImageListSchema,
  variants: productVariantListSchema,
  testimonials: testimonialListSchema,
})

function invalidateProducts(...slugs: Array<string | undefined | null>) {
  updateTag("products")
  updateTag("articles")
  revalidatePath("/")
  revalidatePath("/produk")
  revalidatePath("/staffcthi/produk")
  revalidatePath("/artikel")
  for (const slug of new Set(
    slugs.filter((value): value is string => Boolean(value))
  )) {
    revalidatePath(`/produk/${slug}`)
  }
}

export async function saveProduct(
  previousState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  const staff = await requireStaff()
  const failure = (message: string): ProductActionState => ({
    message,
    ...(previousState.productId ? { productId: previousState.productId } : {}),
    ...(previousState.images ? { images: previousState.images } : {}),
    ...(previousState.testimonials
      ? { testimonials: previousState.testimonials }
      : {}),
  })
  const rawId = formData.get("productId")
  const productId = rawId === "" ? null : productIdSchema.safeParse(rawId)
  if (productId && !productId.success) {
    return failure("ID produk tidak valid.")
  }

  let rawImages: unknown
  try {
    rawImages = JSON.parse(String(formData.get("images") ?? "[]"))
  } catch {
    return failure("Data foto produk tidak valid.")
  }

  let rawTestimonials: unknown
  try {
    rawTestimonials = JSON.parse(String(formData.get("testimonials") ?? "[]"))
  } catch {
    return failure("Data testimoni tidak valid.")
  }

  let rawVariants: unknown
  try {
    rawVariants = JSON.parse(String(formData.get("variants") ?? "[]"))
  } catch {
    return failure("Data variasi ukuran produk tidak valid.")
  }

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    summary: formData.get("summary") ?? "",
    description: formData.get("description") ?? "",
    price: formData.get("price"),
    orderUrl: formData.get("orderUrl") ?? "",
    status: formData.get("status"),
    isPinned:
      formData.get("isPinned") === "true" ||
      formData.get("isPinned") === "on",
    isPreorder:
      formData.get("isPreorder") === "true" ||
      formData.get("isPreorder") === "on",
    preorderDays: formData.get("preorderDays") ?? "",
    articleIds: formData.getAll("articleIds"),
    images: rawImages,
    variants: rawVariants,
    testimonials: rawTestimonials,
  })
  if (!parsed.success) {
    return failure(
      parsed.error.issues[0]?.message ?? "Periksa kembali data produk."
    )
  }
  if (parsed.data.isPreorder && parsed.data.preorderDays === null) {
    return failure("Masukkan jumlah hari pre-order (minimal 1 hari).")
  }

  const slugResult = parsed.data.slug
    ? slugSchema.safeParse(parsed.data.slug)
    : null
  if (slugResult && !slugResult.success) {
    return failure(slugResult.error.issues[0]?.message ?? "Slug tidak valid.")
  }

  let imageFile: File | null
  try {
    imageFile = await validateImageFile(formData.get("image"))
  } catch (error) {
    if (error instanceof MediaValidationError) {
      return failure(error.message)
    }
    throw error
  }

  const supabase = await createSupabaseServerClient()
  const currentProductId = productId?.success ? productId.data : undefined
  const { data: currentProduct, error: currentError } = currentProductId
    ? await supabase
        .from("products")
        .select("id,slug,image_url,is_pinned")
        .eq("id", currentProductId)
        .is("deleted_at", null)
        .maybeSingle()
    : { data: null, error: null }

  if (currentError) {
    console.error("Failed to load product before saving", currentError)
    return failure("Data produk saat ini tidak dapat dibaca.")
  }
  if (currentProductId && !currentProduct) {
    return failure("Produk tidak ditemukan.")
  }

  if (parsed.data.isPinned && !currentProduct?.is_pinned) {
    let pinCountQuery = supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("is_pinned", true)
      .is("deleted_at", null)
    if (currentProductId) {
      pinCountQuery = pinCountQuery.neq("id", currentProductId)
    }
    const { count: pinnedCount, error: pinCountError } = await pinCountQuery
    if (pinCountError) {
      console.error("Failed to count pinned products", pinCountError)
      return failure("Gagal memeriksa jumlah produk yang di-pin.")
    }
    if ((pinnedCount ?? 0) >= MAX_PINNED_PRODUCTS) {
      return failure(
        `Maksimal ${MAX_PINNED_PRODUCTS} produk yang dapat di-pin di beranda. Lepas pin produk lain terlebih dahulu.`
      )
    }
  }

  const { data: currentTestimonials, error: testimonialsReadError } =
    currentProductId
      ? await supabase
          .from("product_testimonials")
          .select("id,image_url,video_url,sort_order")
          .eq("product_id", currentProductId)
          .order("sort_order")
      : { data: [], error: null }
  if (testimonialsReadError) {
    console.error(
      "Failed to load product testimonials before saving",
      testimonialsReadError
    )
    return failure("Testimoni produk saat ini tidak dapat dibaca.")
  }

  const existingTestimonials = new Map(
    (currentTestimonials ?? []).map((testimonial) => [
      testimonial.id,
      testimonial,
    ])
  )
  const testimonialPayload: Array<{
    image_url: string | null
    video_url: string | null
    sort_order: number
  }> = []
  const ownedMediaPath = new RegExp(
    `^products/${staff.id}/[0-9a-f-]{36}\\.(jpg|png|webp)$`,
    "i"
  )
  for (const [index, testimonial] of parsed.data.testimonials.entries()) {
    if (testimonial.type === "image") {
      if (testimonial.path) {
        if (!ownedMediaPath.test(testimonial.path)) {
          return failure("Path gambar testimoni tidak valid.")
        }
        const { data: image } = supabase.storage
          .from("media")
          .getPublicUrl(testimonial.path)
        testimonialPayload.push({
          image_url: image.publicUrl,
          video_url: null,
          sort_order: index,
        })
      } else {
        const existing = existingTestimonials.get(testimonial.id)
        if (!existing?.image_url || existing.video_url) {
          return failure(
            "Pilih gambar untuk setiap testimoni gambar yang baru."
          )
        }
        testimonialPayload.push({
          image_url: existing.image_url,
          video_url: null,
          sort_order: index,
        })
      }
      continue
    }

    if (!testimonial.videoUrl || !getYouTubeVideoId(testimonial.videoUrl)) {
      return failure(
        "Tautan video testimoni harus berupa video YouTube yang valid."
      )
    }
    testimonialPayload.push({
      image_url: null,
      video_url: testimonial.videoUrl,
      sort_order: index,
    })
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
    return failure("Artikel terkait tidak dapat diverifikasi.")
  }
  if (articles.length !== articleIds.length) {
    return failure("Salah satu artikel terkait tidak tersedia.")
  }

  const existingProductImages = parseProductImages(currentProduct?.image_url)
  const existingProductImageSet = new Set(existingProductImages)
  const resolvedImageUrls: string[] = []

  for (const entry of parsed.data.images) {
    if (entry.path) {
      if (!ownedMediaPath.test(entry.path)) {
        return failure("Path foto produk tidak valid.")
      }
      const { data: image } = supabase.storage
        .from("media")
        .getPublicUrl(entry.path)
      resolvedImageUrls.push(image.publicUrl)
    } else if (entry.url && existingProductImageSet.has(entry.url)) {
      resolvedImageUrls.push(entry.url)
    } else {
      return failure("Data foto produk tidak valid.")
    }
  }

  let uploadedImage: { path: string; url: string } | null = null
  if (imageFile) {
    if (resolvedImageUrls.length >= MAX_PRODUCT_IMAGES) {
      return failure(`Maksimal ${MAX_PRODUCT_IMAGES} foto untuk setiap produk.`)
    }
    const extension = getImageExtension(imageFile)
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
      return failure("Gambar produk tidak dapat diunggah.")
    }
    const { data: publicUrl } = supabase.storage
      .from("media")
      .getPublicUrl(data.path)
    uploadedImage = { path: data.path, url: publicUrl.publicUrl }
    resolvedImageUrls.push(uploadedImage.url)
  }

  const serializedProductImages = serializeProductImages(resolvedImageUrls)

  let slug: string
  try {
    slug = await getUniqueSlug(
      "products",
      slugResult?.success ? slugResult.data : parsed.data.name,
      { excludeId: currentProductId, fallback: "produk" }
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
    if (error instanceof SlugError) {
      return failure(error.message)
    }
    throw error
  }

  let nextSortOrder: number | undefined
  if (!currentProductId) {
    const { data: maxOrderRow, error: maxOrderError } = await supabase
      .from("products")
      .select("sort_order")
      .is("deleted_at", null)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle()

    if (!maxOrderError) {
      nextSortOrder = (maxOrderRow?.sort_order ?? 0) + 1
    } else if (maxOrderError.code !== "42703") {
      console.error("Failed to read next product sort order", maxOrderError)
    }
  }

  const productPayload = {
    name: parsed.data.name,
    slug,
    summary: parsed.data.summary || null,
    description: parsed.data.description || null,
    image_url: serializedProductImages,
    price: parsed.data.price,
    variants: parsed.data.variants,
    order_url: parsed.data.orderUrl,
    status: parsed.data.status,
    is_pinned: parsed.data.isPinned,
    is_preorder: parsed.data.isPreorder,
    preorder_days: parsed.data.isPreorder ? parsed.data.preorderDays : null,
    ...(nextSortOrder !== undefined ? { sort_order: nextSortOrder } : {}),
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
    return failure("Produk tidak dapat disimpan. Coba lagi.")
  }

  const savedProductId = savedProductResult.data.id
  const [
    { error: articleRelationsError },
    { error: testimonialRelationsError },
  ] = await Promise.all([
    supabase.rpc("replace_product_articles", {
      p_product_id: savedProductId,
      p_article_ids: articleIds,
    }),
    supabase.rpc("replace_product_testimonials", {
      p_product_id: savedProductId,
      p_testimonials: testimonialPayload,
    }),
  ])
  if (articleRelationsError) {
    console.error(
      "Failed to update product article links",
      articleRelationsError
    )
  }
  if (testimonialRelationsError) {
    console.error(
      "Failed to update product testimonials",
      testimonialRelationsError
    )
  }
  invalidateProducts(currentProduct?.slug, slug)

  const mediaUrlsToKeep = testimonialRelationsError
    ? (currentTestimonials ?? []).map(({ image_url }) => image_url)
    : testimonialPayload.map(({ image_url }) => image_url)
  const retainedTestimonialPaths = new Set(
    mediaUrlsToKeep
      .map((imageUrl) =>
        imageUrl ? extractMediaStoragePath(imageUrl, "products") : null
      )
      .filter((path): path is string => Boolean(path))
  )
  const retainedProductPaths = new Set(
    parseProductImages(serializedProductImages)
      .map((imageUrl) => extractMediaStoragePath(imageUrl, "products"))
      .filter((path): path is string => Boolean(path))
  )
  const obsoleteMediaPaths: string[] = []
  for (const oldImageUrl of existingProductImages) {
    const oldPath = extractMediaStoragePath(oldImageUrl, "products")
    if (
      oldPath &&
      !retainedProductPaths.has(oldPath) &&
      !retainedTestimonialPaths.has(oldPath)
    ) {
      obsoleteMediaPaths.push(oldPath)
    }
  }
  if (!testimonialRelationsError) {
    const retainedImageUrls = new Set(
      testimonialPayload
        .map(({ image_url }) => image_url)
        .filter((url): url is string => Boolean(url))
    )
    for (const testimonial of currentTestimonials ?? []) {
      if (
        testimonial.image_url &&
        !retainedImageUrls.has(testimonial.image_url)
      ) {
        const path = extractMediaStoragePath(testimonial.image_url, "products")
        if (path && !retainedProductPaths.has(path)) {
          obsoleteMediaPaths.push(path)
        }
      }
    }
  }
  const uniqueObsoleteMediaPaths = [...new Set(obsoleteMediaPaths)]
  let storageWarning = false
  if (uniqueObsoleteMediaPaths.length) {
    const { error } = await supabase.storage
      .from("media")
      .remove(uniqueObsoleteMediaPaths)
    if (error) {
      console.error("Failed to remove old product media", error)
      storageWarning = true
    }
  }
  if (articleRelationsError || testimonialRelationsError || storageWarning) {
    const details = [
      articleRelationsError ? "relasi artikel" : null,
      testimonialRelationsError ? "testimoni" : null,
      storageWarning ? "sebagian file lama" : null,
    ].filter((detail): detail is string => Boolean(detail))
    let savedTestimonials: ProductTestimonial[] | undefined
    if (!testimonialRelationsError) {
      const { data, error } = await supabase
        .from("product_testimonials")
        .select("id,image_url,video_url,sort_order")
        .eq("product_id", savedProductId)
        .order("sort_order")
      if (error) {
        console.error("Failed to reload saved product testimonials", error)
      } else {
        savedTestimonials = data
      }
    }
    return {
      success: true,
      productId: savedProductId,
      images: parseProductImages(serializedProductImages),
      ...(savedTestimonials ? { testimonials: savedTestimonials } : {}),
      message: `Produk tersimpan, tetapi ${details.join(", ")} tidak dapat diperbarui.`,
    }
  }
  redirect("/staffcthi/produk")
}

async function uploadScopedProductImage(
  formData: FormData,
  emptyMessage: string,
  failureMessage: string
) {
  const staff = await requireStaff()
  let file: File | null
  try {
    file = await validateImageFile(formData.get("image"), { required: true })
  } catch (error) {
    if (error instanceof MediaValidationError) {
      return { error: error.message }
    }
    throw error
  }
  if (!file) return { error: emptyMessage }

  const supabase = await createSupabaseServerClient()
  const extension = getImageExtension(file)
  const path = `products/${staff.id}/${crypto.randomUUID()}.${extension}`
  const { data, error } = await supabase.storage
    .from("media")
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    })
  if (error) {
    console.error("Failed to upload product media", error)
    return { error: failureMessage }
  }
  const { data: image } = supabase.storage.from("media").getPublicUrl(data.path)
  return { path: data.path, url: image.publicUrl }
}

async function removeScopedProductImage(
  formData: FormData,
  invalidMessage: string,
  failureMessage: string
) {
  const staff = await requireStaff()
  const path = formData.get("path")
  const ownedMediaPath = new RegExp(
    `^products/${staff.id}/[0-9a-f-]{36}\\.(jpg|png|webp)$`,
    "i"
  )
  if (typeof path !== "string" || !ownedMediaPath.test(path)) {
    return { error: invalidMessage }
  }

  const { error } = await (
    await createSupabaseServerClient()
  ).storage
    .from("media")
    .remove([path])
  if (error) {
    console.error("Failed to remove unused product media", error)
    return { error: failureMessage }
  }
  return { success: true }
}

export async function uploadProductImage(formData: FormData) {
  return uploadScopedProductImage(
    formData,
    "Pilih foto produk terlebih dahulu.",
    "Foto produk tidak dapat diunggah."
  )
}

export async function removeProductImageUpload(formData: FormData) {
  return removeScopedProductImage(
    formData,
    "Path foto produk sementara tidak valid.",
    "Foto produk tidak dapat dihapus dari penyimpanan."
  )
}

export async function uploadProductTestimonialImage(formData: FormData) {
  return uploadScopedProductImage(
    formData,
    "Pilih gambar testimoni terlebih dahulu.",
    "Gambar testimoni tidak dapat diunggah."
  )
}

export async function removeProductTestimonialUpload(formData: FormData) {
  return removeScopedProductImage(
    formData,
    "Path gambar testimoni sementara tidak valid.",
    "Gambar testimoni tidak dapat dihapus dari penyimpanan."
  )
}

export async function deleteProduct(
  _previousState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  await requireStaff()
  const id = productIdSchema.safeParse(formData.get("productId"))
  if (!id.success) return { message: "ID produk tidak valid." }

  const supabase = await createSupabaseServerClient()
  const [
    { data: product, error: readError },
    { data: testimonials, error: testimonialsError },
  ] = await Promise.all([
    supabase
      .from("products")
      .select("slug,image_url")
      .eq("id", id.data)
      .is("deleted_at", null)
      .maybeSingle(),
    supabase
      .from("product_testimonials")
      .select("image_url")
      .eq("product_id", id.data),
  ])
  if (readError) {
    console.error("Failed to load product before delete", readError)
    return { message: "Data produk tidak dapat dibaca." }
  }
  if (testimonialsError) {
    console.error(
      "Failed to load product testimonials before delete",
      testimonialsError
    )
    return { message: "Testimoni produk tidak dapat dibaca." }
  }
  if (!product) return { message: "Produk tidak ditemukan." }

  const { error } = await supabase.from("products").delete().eq("id", id.data)
  if (error) {
    console.error("Failed to delete product", error)
    return { message: "Produk tidak dapat dihapus." }
  }

  invalidateProducts(product.slug)
  const mediaPaths = [
    ...parseProductImages(product.image_url).map((imageUrl) =>
      extractMediaStoragePath(imageUrl, "products")
    ),
    ...(testimonials ?? []).map(({ image_url }) =>
      extractMediaStoragePath(image_url, "products")
    ),
  ].filter((path): path is string => Boolean(path))
  const uniqueMediaPaths = [...new Set(mediaPaths)]
  if (uniqueMediaPaths.length) {
    const { error: storageError } = await supabase.storage
      .from("media")
      .remove(uniqueMediaPaths)
    if (storageError) {
      console.error("Failed to remove deleted product media", storageError)
      return {
        success: true,
        message:
          "Produk terhapus, tetapi sebagian media gagal dihapus dari Storage.",
      }
    }
  }
  return { success: true, message: "Produk berhasil dihapus." }
}

export async function toggleProductPin(
  _previousState: ProductActionState,
  formData: FormData
): Promise<ProductActionState> {
  await requireStaff()
  const id = productIdSchema.safeParse(formData.get("productId"))
  if (!id.success) return { message: "ID produk tidak valid." }

  const nextPinned = formData.get("nextPinned") === "true"
  const supabase = await createSupabaseServerClient()
  if (nextPinned) {
    const { count: pinnedCount, error: pinCountError } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("is_pinned", true)
      .is("deleted_at", null)
      .neq("id", id.data)
    if (pinCountError) {
      console.error("Failed to count pinned products", pinCountError)
      return { message: "Gagal memeriksa jumlah produk yang di-pin." }
    }
    if ((pinnedCount ?? 0) >= MAX_PINNED_PRODUCTS) {
      return {
        message: `Maksimal ${MAX_PINNED_PRODUCTS} produk yang dapat di-pin di beranda. Lepas pin produk lain terlebih dahulu.`,
      }
    }
  }
  const { data: updatedProduct, error } = await supabase
    .from("products")
    .update({ is_pinned: nextPinned })
    .eq("id", id.data)
    .is("deleted_at", null)
    .select("id, slug")
    .maybeSingle()

  if (error) {
    console.error("Failed to toggle product pin", error)
    return { message: "Status highlight produk tidak dapat diperbarui." }
  }
  if (!updatedProduct) {
    return { message: "Produk tidak ditemukan." }
  }

  invalidateProducts(updatedProduct.slug)
  return {}
}

async function fetchOrderedActiveProducts(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>
) {
  const { data, error } = await supabase
    .from("products")
    .select("id, is_pinned, sort_order")
    .is("deleted_at", null)
    .order("is_pinned", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
    .order("id", { ascending: true })

  if (error) {
    if (error.code === "42703") {
      return {
        error:
          "Fitur urutan belum aktif. Terapkan migrasi sort_order produk di Supabase terlebih dahulu.",
        rows: null,
      }
    }
    console.error("Failed to fetch products for reordering", error)
    return { error: "Daftar urutan produk tidak dapat dimuat.", rows: null }
  }

  return { error: null, rows: data }
}

async function persistProductOrder(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  orderedIds: string[],
  currentRows: Array<{ id: string; sort_order: number | null }>
): Promise<ProductActionState> {
  const { error } = await supabase.rpc("reorder_products", {
    p_product_ids: orderedIds,
  })
  if (!error) {
    invalidateProducts()
    return { success: true }
  }

  // Fallback to direct row updates in deterministic ID order if PostgREST hasn't reloaded the new RPC in schema cache yet (PGRST202).
  if (error.code === "PGRST202" || error.code === "42883") {
    const existingOrderMap = new Map(
      currentRows.map((row) => [row.id, row.sort_order])
    )
    const changedUpdates = orderedIds
      .map((id, idx) => ({ id, nextOrder: idx + 1 }))
      .filter(({ id, nextOrder }) => existingOrderMap.get(id) !== nextOrder)
      .sort((a, b) => a.id.localeCompare(b.id))

    for (const { id, nextOrder } of changedUpdates) {
      const { error: updateError } = await supabase
        .from("products")
        .update({ sort_order: nextOrder })
        .eq("id", id)
        .is("deleted_at", null)

      if (updateError) {
        console.error("Failed fallback product order update", updateError)
        return { message: "Urutan produk gagal disimpan." }
      }
    }

    invalidateProducts()
    return { success: true }
  }

  console.error("Failed to persist product order", error)
  return { message: "Urutan produk gagal disimpan." }
}

export async function moveProductOrder(
  productId: string,
  direction: "up" | "down"
): Promise<ProductActionState> {
  await requireStaff()
  const parsedId = productIdSchema.safeParse(productId)
  const parsedDir = z.enum(["up", "down"]).safeParse(direction)
  if (!parsedId.success || !parsedDir.success) {
    return { message: "Parameter urutan produk tidak valid." }
  }

  const supabase = await createSupabaseServerClient()
  const { error, rows } = await fetchOrderedActiveProducts(supabase)
  if (error || !rows) return { message: error ?? "Gagal memuat produk." }

  const index = rows.findIndex((row) => row.id === parsedId.data)
  if (index === -1) return { message: "Produk tidak ditemukan." }

  const targetIndex = parsedDir.data === "up" ? index - 1 : index + 1
  if (targetIndex < 0 || targetIndex >= rows.length) {
    return { message: "Produk sudah berada di batas urutan." }
  }

  const currentRow = rows[index]!
  const targetRow = rows[targetIndex]!
  if (Boolean(currentRow.is_pinned) !== Boolean(targetRow.is_pinned)) {
    return {
      message:
        "Urutan hanya dapat diubah dalam kelompok yang sama (Pin Beranda atau katalog reguler).",
    }
  }

  const nextIds = rows.map((row) => row.id)
  ;[nextIds[index], nextIds[targetIndex]] = [
    nextIds[targetIndex]!,
    nextIds[index]!,
  ]

  return persistProductOrder(supabase, nextIds, rows)
}

export async function reorderProducts(
  orderedSliceIds: string[],
  startIndex: number
): Promise<ProductActionState> {
  await requireStaff()
  const parsedSlice = z.array(productIdSchema).min(1).max(100).safeParse(orderedSliceIds)
  const parsedStart = z.number().int().min(0).safeParse(startIndex)
  if (!parsedSlice.success || !parsedStart.success) {
    return { message: "Data urutan produk tidak valid." }
  }

  const uniqueSlice = new Set(parsedSlice.data)
  if (uniqueSlice.size !== parsedSlice.data.length) {
    return { message: "Daftar urutan produk mengandung duplikat." }
  }

  const supabase = await createSupabaseServerClient()
  const { error, rows } = await fetchOrderedActiveProducts(supabase)
  if (error || !rows) return { message: error ?? "Gagal memuat produk." }

  const currentSlice = rows.slice(
    parsedStart.data,
    parsedStart.data + parsedSlice.data.length
  )
  if (currentSlice.length !== parsedSlice.data.length) {
    return { message: "Daftar produk berubah. Muat ulang halaman lalu coba lagi." }
  }

  const rowMap = new Map(currentSlice.map((row) => [row.id, row]))
  for (let i = 0; i < parsedSlice.data.length; i += 1) {
    const incomingId = parsedSlice.data[i]!
    const incomingRow = rowMap.get(incomingId)
    const slotRow = currentSlice[i]!
    if (
      !incomingRow ||
      Boolean(incomingRow.is_pinned) !== Boolean(slotRow.is_pinned)
    ) {
      return {
        message:
          "Urutan berubah atau melampaui batas Pin Beranda. Muat ulang halaman lalu coba lagi.",
      }
    }
  }

  const nextIds = rows.map((row) => row.id)
  nextIds.splice(parsedStart.data, parsedSlice.data.length, ...parsedSlice.data)
  return persistProductOrder(supabase, nextIds, rows)
}
