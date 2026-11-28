"use server"

import { revalidatePath, updateTag } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import { requireStaff } from "@/lib/auth"
import { isArticleDocument } from "@/lib/article-content"
import { getSupabasePublicEnv } from "@/lib/env"
import { createSupabaseAdminClient } from "@/lib/supabase/admin"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export type ArticleActionState = {
  message?: string
}

const slugSchema = z
  .string()
  .trim()
  .max(180)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung."
  )

const articleSchema = z.object({
  title: z.string().trim().min(1, "Judul wajib diisi.").max(200),
  slug: z.string().trim().max(220),
  excerpt: z.string().trim().max(500),
  categoryId: z.uuid().or(z.literal("")),
  tagIds: z.array(z.uuid()).max(50),
  productIds: z.array(z.uuid()).max(100),
  status: z.enum(["draft", "published", "archived"]),
  metaTitle: z.string().trim().max(200),
  metaDescription: z.string().trim().max(320),
  content: z.string().min(1, "Konten artikel wajib diisi."),
})

const articleIdSchema = z.uuid()
const imageTypes = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const

class ArticleActionError extends Error {}

function slugify(value: string) {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

  return slug || "artikel"
}

async function getUniqueSlug(value: string, articleId?: string) {
  const baseSlug = slugify(value)
  const admin = createSupabaseAdminClient()

  for (let suffix = 1; suffix <= 1000; suffix += 1) {
    const candidate = suffix === 1 ? baseSlug : `${baseSlug}-${suffix}`
    const { data, error } = await admin
      .from("articles")
      .select("id")
      .eq("slug", candidate)
      .maybeSingle()

    if (error) {
      console.error("Failed to check article slug uniqueness", error)
      throw new ArticleActionError("Slug tidak dapat diverifikasi.")
    }

    if (!data || data.id === articleId) {
      return candidate
    }
  }

  throw new ArticleActionError("Tidak dapat membuat slug unik dari judul ini.")
}

async function getOptionalImage(formData: FormData, key: string) {
  const value = formData.get(key)
  if (value === null || typeof value === "string" || value.size === 0) {
    return null
  }

  if (
    !(value instanceof File) ||
    !Object.hasOwn(imageTypes, value.type) ||
    value.size > 5 * 1024 * 1024
  ) {
    throw new ArticleActionError("Pilih gambar JPG, PNG, atau WebP maksimal 5 MB.")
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
    throw new ArticleActionError("Isi file bukan gambar JPG, PNG, atau WebP yang valid.")
  }

  return value
}

export async function uploadArticleImage(formData: FormData) {
  const staff = await requireStaff()
  const file = await getOptionalImage(formData, "image")

  if (!file) {
    return { error: "Pilih gambar terlebih dahulu." }
  }

  const supabase = await createSupabaseServerClient()
  const extension = imageTypes[file.type as keyof typeof imageTypes]
  const path = `articles/${staff.id}/${crypto.randomUUID()}.${extension}`
  const { data, error } = await supabase.storage
    .from("media")
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    })

  if (error) {
    console.error("Failed to upload article image", error)
    return { error: "Gambar tidak dapat diunggah." }
  }

  const { data: publicUrl } = supabase.storage.from("media").getPublicUrl(data.path)
  return { url: publicUrl.publicUrl }
}

function invalidateArticles(slug?: string) {
  updateTag("articles")
  updateTag("article-categories")
  updateTag("article-tags")
  updateTag("products")
  revalidatePath("/artikel")
  revalidatePath("/produk")
  revalidatePath("/admin/artikel")
  revalidatePath("/admin/kategori")
  if (slug) {
    revalidatePath(`/artikel/${slug}`)
  }
}

export async function saveArticle(
  _previousState: ArticleActionState,
  formData: FormData
): Promise<ArticleActionState> {
  const staff = await requireStaff()
  const articleIdRaw = formData.get("articleId")
  const articleId = articleIdRaw === "" ? null : articleIdSchema.safeParse(articleIdRaw)

  if (articleId && !articleId.success) {
    return { message: "ID artikel tidak valid." }
  }

  const parsed = articleSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    excerpt: formData.get("excerpt") ?? "",
    categoryId: formData.get("categoryId") ?? "",
    tagIds: formData.getAll("tagIds"),
    productIds: formData.getAll("productIds"),
    status: formData.get("status"),
    metaTitle: formData.get("metaTitle") ?? "",
    metaDescription: formData.get("metaDescription") ?? "",
    content: formData.get("content"),
  })

  if (!parsed.success) {
    return {
      message: parsed.error.issues[0]?.message ?? "Periksa kembali data artikel.",
    }
  }

  let content: unknown
  try {
    content = JSON.parse(parsed.data.content)
  } catch {
    return { message: "Format konten artikel tidak valid." }
  }
  if (!isArticleDocument(content)) {
    return { message: "Konten artikel wajib diisi dengan format yang valid." }
  }

  const productIds = [...new Set(parsed.data.productIds)]
  const supabase = await createSupabaseServerClient()
  if (productIds.length) {
    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("id")
      .in("id", productIds)
      .is("deleted_at", null)
    if (productsError) {
      console.error("Failed to validate linked article products", productsError)
      return { message: "Produk terkait tidak dapat diverifikasi." }
    }
    if (products.length !== productIds.length) {
      return { message: "Salah satu produk terkait tidak tersedia." }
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
  const desiredSlug = slugResult?.success
    ? slugResult.data
    : slugify(parsed.data.title)

  let coverFile: File | null
  try {
    coverFile = await getOptionalImage(formData, "cover")
  } catch (error) {
    if (error instanceof ArticleActionError) {
      return { message: error.message }
    }
    throw error
  }

  const currentArticleId = articleId?.success ? articleId.data : undefined
  const { data: currentArticle, error: currentError } = currentArticleId
    ? await supabase
        .from("articles")
        .select("id, slug, cover_url, status, published_at")
        .eq("id", currentArticleId)
        .is("deleted_at", null)
        .maybeSingle()
    : { data: null, error: null }

  if (currentError) {
    console.error("Failed to load article before saving", currentError)
    return { message: "Artikel saat ini tidak dapat dibaca." }
  }
  if (currentArticleId && !currentArticle) {
    return { message: "Artikel tidak ditemukan atau sudah dihapus." }
  }

  let newCover: { path: string; url: string } | null = null
  if (coverFile) {
    try {
      const extension = imageTypes[coverFile.type as keyof typeof imageTypes]
      const path = `articles/${staff.id}/${crypto.randomUUID()}.${extension}`
      const { data, error } = await supabase.storage
        .from("media")
        .upload(path, coverFile, {
          cacheControl: "3600",
          contentType: coverFile.type,
          upsert: false,
        })
      if (error) {
        console.error("Failed to upload article cover", error)
        return { message: "Gambar cover tidak dapat diunggah." }
      }
      const { data: publicUrl } = supabase.storage.from("media").getPublicUrl(data.path)
      newCover = { path: data.path, url: publicUrl.publicUrl }
    } catch (error) {
      if (error instanceof ArticleActionError) {
        return { message: error.message }
      }
      throw error
    }
  }

  let slug: string
  try {
    slug = await getUniqueSlug(desiredSlug, currentArticleId)
  } catch (error) {
    if (newCover) {
      const { error: cleanupError } = await supabase.storage
        .from("media")
        .remove([newCover.path])
      if (cleanupError) {
        console.error("Failed to clean up uploaded article cover", cleanupError)
      }
    }
    if (error instanceof ArticleActionError) {
      return { message: error.message }
    }
    throw error
  }

  const publishedAt =
    parsed.data.status === "published"
      ? currentArticle?.published_at ?? new Date().toISOString()
      : (currentArticle?.published_at ?? null)
  const articlePayload = {
    title: parsed.data.title,
    slug,
    excerpt: parsed.data.excerpt || null,
    content,
    cover_url: newCover?.url ?? currentArticle?.cover_url ?? null,
    category_id: parsed.data.categoryId || null,
    status: parsed.data.status,
    published_at: publishedAt,
    meta_title: parsed.data.metaTitle || null,
    meta_description: parsed.data.metaDescription || null,
    ...(currentArticle ? {} : { author_id: staff.id }),
  }

  let savedArticleId = currentArticleId
  const articleResult = currentArticleId
    ? await supabase
        .from("articles")
        .update(articlePayload)
        .eq("id", currentArticleId)
        .select("id")
        .single()
    : await supabase
        .from("articles")
        .insert(articlePayload)
        .select("id")
        .single()

  if (articleResult.error) {
    console.error("Failed to save article", articleResult.error)
    if (newCover) {
      const { error } = await supabase.storage.from("media").remove([newCover.path])
      if (error) {
        console.error("Failed to clean up uploaded article cover", error)
      }
    }
    return { message: "Artikel tidak dapat disimpan. Coba lagi." }
  }

  savedArticleId = articleResult.data.id
  invalidateArticles(currentArticle?.slug)
  const { error: tagsError } = await supabase.rpc("replace_article_tags", {
    p_article_id: savedArticleId,
    p_tag_ids: [...new Set(parsed.data.tagIds)],
  })

  if (tagsError) {
    console.error("Failed to replace article tags", tagsError)
    return { message: "Artikel tersimpan, tetapi tag tidak dapat diperbarui." }
  }

  const { error: productsError } = await supabase.rpc(
    "replace_article_products",
    {
      p_article_id: savedArticleId,
      p_product_ids: productIds,
    }
  )
  if (productsError) {
    console.error("Failed to replace article product links", productsError)
    return {
      message: "Artikel tersimpan, tetapi relasi produk tidak dapat diperbarui.",
    }
  }

  if (newCover && currentArticle?.cover_url) {
    const oldCoverPath = getArticleStoragePath(currentArticle.cover_url)
    if (oldCoverPath) {
      const { error } = await supabase.storage.from("media").remove([oldCoverPath])
      if (error) {
        console.error("Failed to remove old article cover", error)
      }
    }
  }

  redirect("/admin/artikel")
}

function getArticleStoragePath(publicUrl: string) {
  const parsedUrl = z.url().safeParse(publicUrl)
  if (!parsedUrl.success) {
    return null
  }

  const url = new URL(parsedUrl.data)
  const { NEXT_PUBLIC_SUPABASE_URL } = getSupabasePublicEnv()
  const prefix = "/storage/v1/object/public/media/"
  if (
    url.origin !== new URL(NEXT_PUBLIC_SUPABASE_URL).origin ||
    !url.pathname.startsWith(prefix)
  ) {
    return null
  }
  const path = url.pathname.slice(prefix.length)
  return path.startsWith("articles/") && !path.includes("%") ? path : null
}

export async function softDeleteArticle(
  _previousState: ArticleActionState,
  formData: FormData
): Promise<ArticleActionState> {
  await requireStaff()
  const id = articleIdSchema.safeParse(formData.get("articleId"))
  if (!id.success) {
    return { message: "ID artikel tidak valid." }
  }

  const supabase = await createSupabaseServerClient()
  const { data: article, error: readError } = await supabase
    .from("articles")
    .select("slug")
    .eq("id", id.data)
    .is("deleted_at", null)
    .maybeSingle()

  if (readError) {
    console.error("Failed to load article before soft delete", readError)
    return { message: "Artikel tidak dapat dibaca." }
  }
  if (!article) {
    return { message: "Artikel tidak ditemukan." }
  }

  const { error } = await supabase
    .from("articles")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id.data)

  if (error) {
    console.error("Failed to soft delete article", error)
    return { message: "Artikel tidak dapat dihapus." }
  }

  invalidateArticles(article.slug)
  return {}
}

export async function restoreArticle(
  _previousState: ArticleActionState,
  formData: FormData
): Promise<ArticleActionState> {
  await requireStaff("super_admin")
  const id = articleIdSchema.safeParse(formData.get("articleId"))
  if (!id.success) {
    return { message: "ID artikel tidak valid." }
  }

  const supabase = await createSupabaseServerClient()
  const { data: restoredArticle, error } = await supabase
    .from("articles")
    .update({ deleted_at: null })
    .eq("id", id.data)
    .not("deleted_at", "is", null)
    .select("id")
    .maybeSingle()

  if (error) {
    console.error("Failed to restore article", error)
    return { message: "Artikel tidak dapat dipulihkan." }
  }

  if (!restoredArticle) {
    return { message: "Artikel tidak ditemukan di arsip." }
  }

  invalidateArticles()
  return {}
}
