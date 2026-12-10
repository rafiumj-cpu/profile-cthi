"use server"

import { revalidatePath, updateTag } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import { isArticleDocument } from "@/lib/article-content"
import { requireStaff } from "@/lib/auth"
import {
  extractMediaStoragePath,
  getImageExtension,
  MediaValidationError,
  validateImageFile,
} from "@/lib/media"
import { getUniqueSlug, SlugError, slugify, slugSchema } from "@/lib/slug"
import { createSupabaseServerClient } from "@/lib/supabase/server"
import { formatTitleCase } from "@/lib/title-case"

export type ArticleActionState = {
  message?: string
}

const articleSchema = z.object({
  title: z.string().trim().min(1, "Judul wajib diisi.").max(200),
  slug: z.string().trim().max(220),
  excerpt: z.string().trim().max(500),
  categoryId: z.uuid().or(z.literal("")),
  tagIds: z.array(z.uuid()).max(50),
  productIds: z.array(z.uuid()).max(100),
  status: z.enum(["draft", "published", "archived"]),
  isPinned: z.boolean(),
  metaTitle: z.string().trim().max(200),
  metaDescription: z.string().trim().max(320),
  content: z.string().min(1, "Konten artikel wajib diisi."),
})

const MAX_PINNED_ARTICLES = 2
const articleIdSchema = z.uuid()

export async function uploadArticleImage(formData: FormData) {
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

  if (!file) {
    return { error: "Pilih gambar terlebih dahulu." }
  }

  const supabase = await createSupabaseServerClient()
  const extension = getImageExtension(file)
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

  const { data: publicUrl } = supabase.storage
    .from("media")
    .getPublicUrl(data.path)
  return { url: publicUrl.publicUrl }
}

function invalidateArticles(...slugs: Array<string | undefined | null>) {
  updateTag("articles")
  updateTag("article-categories")
  updateTag("article-tags")
  updateTag("products")
  revalidatePath("/")
  revalidatePath("/artikel")
  revalidatePath("/produk")
  revalidatePath("/staffcthi/artikel")
  revalidatePath("/staffcthi/kategori")
  for (const slug of new Set(slugs.filter((value): value is string => Boolean(value)))) {
    revalidatePath(`/artikel/${slug}`)
  }
}

export async function saveArticle(
  _previousState: ArticleActionState,
  formData: FormData
): Promise<ArticleActionState> {
  const staff = await requireStaff()
  const articleIdRaw = formData.get("articleId")
  const articleId =
    articleIdRaw === "" ? null : articleIdSchema.safeParse(articleIdRaw)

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
    isPinned:
      formData.get("isPinned") === "true" ||
      formData.get("isPinned") === "on",
    metaTitle: formData.get("metaTitle") ?? "",
    metaDescription: formData.get("metaDescription") ?? "",
    content: formData.get("content"),
  })

  if (!parsed.success) {
    return {
      message:
        parsed.error.issues[0]?.message ?? "Periksa kembali data artikel.",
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
      console.error(
        "Failed to validate linked article products",
        productsError
      )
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
    : slugify(parsed.data.title, "artikel")

  let coverFile: File | null
  try {
    coverFile = await validateImageFile(formData.get("cover"))
  } catch (error) {
    if (error instanceof MediaValidationError) {
      return { message: error.message }
    }
    throw error
  }

  const currentArticleId = articleId?.success ? articleId.data : undefined
  const { data: currentArticle, error: currentError } = currentArticleId
    ? await supabase
        .from("articles")
        .select("id, slug, cover_url, status, is_pinned, published_at")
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

  if (parsed.data.isPinned && !currentArticle?.is_pinned) {
    let pinCountQuery = supabase
      .from("articles")
      .select("id", { count: "exact", head: true })
      .eq("is_pinned", true)
      .is("deleted_at", null)
    if (currentArticleId) {
      pinCountQuery = pinCountQuery.neq("id", currentArticleId)
    }
    const { count: pinnedCount, error: pinCountError } = await pinCountQuery
    if (pinCountError) {
      console.error("Failed to count pinned articles", pinCountError)
      return { message: "Gagal memeriksa jumlah artikel yang di-pin." }
    }
    if ((pinnedCount ?? 0) >= MAX_PINNED_ARTICLES) {
      return {
        message: `Maksimal ${MAX_PINNED_ARTICLES} artikel yang dapat di-pin di beranda. Lepas pin artikel lain terlebih dahulu.`,
      }
    }
  }

  let newCover: { path: string; url: string } | null = null
  if (coverFile) {
    const extension = getImageExtension(coverFile)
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
    const { data: publicUrl } = supabase.storage
      .from("media")
      .getPublicUrl(data.path)
    newCover = { path: data.path, url: publicUrl.publicUrl }
  }

  let slug: string
  try {
    slug = await getUniqueSlug("articles", desiredSlug, {
      excludeId: currentArticleId,
      fallback: "artikel",
    })
  } catch (error) {
    if (newCover) {
      const { error: cleanupError } = await supabase.storage
        .from("media")
        .remove([newCover.path])
      if (cleanupError) {
        console.error(
          "Failed to clean up uploaded article cover",
          cleanupError
        )
      }
    }
    if (error instanceof SlugError) {
      return { message: error.message }
    }
    throw error
  }

  const publishedAt =
    parsed.data.status === "published"
      ? (currentArticle?.published_at ?? new Date().toISOString())
      : (currentArticle?.published_at ?? null)
  const articlePayload = {
    title: formatTitleCase(parsed.data.title),
    slug,
    excerpt: parsed.data.excerpt || null,
    content,
    cover_url: newCover?.url ?? currentArticle?.cover_url ?? null,
    category_id: parsed.data.categoryId || null,
    status: parsed.data.status,
    is_pinned: parsed.data.isPinned,
    published_at: publishedAt,
    meta_title: parsed.data.metaTitle || null,
    meta_description: parsed.data.metaDescription || null,
    ...(currentArticle ? {} : { author_id: staff.id }),
  }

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
      const { error } = await supabase.storage
        .from("media")
        .remove([newCover.path])
      if (error) {
        console.error("Failed to clean up uploaded article cover", error)
      }
    }
    return { message: "Artikel tidak dapat disimpan. Coba lagi." }
  }

  const savedArticleId = articleResult.data.id
  const { error: tagsError } = await supabase.rpc("replace_article_tags", {
    p_article_id: savedArticleId,
    p_tag_ids: [...new Set(parsed.data.tagIds)],
  })

  if (tagsError) {
    console.error("Failed to replace article tags", tagsError)
    invalidateArticles(currentArticle?.slug, slug)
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
    invalidateArticles(currentArticle?.slug, slug)
    return {
      message:
        "Artikel tersimpan, tetapi relasi produk tidak dapat diperbarui.",
    }
  }

  invalidateArticles(currentArticle?.slug, slug)

  if (newCover && currentArticle?.cover_url) {
    const oldCoverPath = extractMediaStoragePath(
      currentArticle.cover_url,
      "articles"
    )
    if (oldCoverPath) {
      const { error } = await supabase.storage
        .from("media")
        .remove([oldCoverPath])
      if (error) {
        console.error("Failed to remove old article cover", error)
      }
    }
  }

  redirect("/staffcthi/artikel")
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
    .update({ deleted_at: new Date().toISOString(), is_pinned: false })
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
    .select("id, slug")
    .maybeSingle()

  if (error) {
    console.error("Failed to restore article", error)
    return { message: "Artikel tidak dapat dipulihkan." }
  }

  if (!restoredArticle) {
    return { message: "Artikel tidak ditemukan di arsip." }
  }

  invalidateArticles(restoredArticle.slug)
  return {}
}

export async function toggleArticlePin(
  _previousState: ArticleActionState,
  formData: FormData
): Promise<ArticleActionState> {
  await requireStaff()
  const id = articleIdSchema.safeParse(formData.get("articleId"))
  if (!id.success) {
    return { message: "ID artikel tidak valid." }
  }
  const nextPinned = formData.get("nextPinned") === "true"

  const supabase = await createSupabaseServerClient()
  if (nextPinned) {
    const { count: pinnedCount, error: pinCountError } = await supabase
      .from("articles")
      .select("id", { count: "exact", head: true })
      .eq("is_pinned", true)
      .is("deleted_at", null)
      .neq("id", id.data)
    if (pinCountError) {
      console.error("Failed to count pinned articles", pinCountError)
      return { message: "Gagal memeriksa jumlah artikel yang di-pin." }
    }
    if ((pinnedCount ?? 0) >= MAX_PINNED_ARTICLES) {
      return {
        message: `Maksimal ${MAX_PINNED_ARTICLES} artikel yang dapat di-pin di beranda. Lepas pin artikel lain terlebih dahulu.`,
      }
    }
  }
  const { data: updatedArticle, error } = await supabase
    .from("articles")
    .update({ is_pinned: nextPinned })
    .eq("id", id.data)
    .is("deleted_at", null)
    .select("id, slug")
    .maybeSingle()

  if (error) {
    console.error("Failed to toggle article pin", error)
    return { message: "Status highlight artikel tidak dapat diperbarui." }
  }
  if (!updatedArticle) {
    return { message: "Artikel tidak ditemukan." }
  }

  invalidateArticles(updatedArticle.slug)
  return {}
}
