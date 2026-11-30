import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { ArrowLeft, Calendar, Clock } from "lucide-react"

import { JsonLd } from "@/components/json-ld"
import {
  getArticleReadingTime,
  getPublicArticleBySlug,
  getRelatedArticles,
  getSafeArticleHtml,
} from "@/lib/articles"
import { getCompanyProfile } from "@/lib/company"
import { getSiteUrl } from "@/lib/site"

import { ProductCard } from "../../produk/_components/product-card"
import { ArticleCard } from "../_components/article-card"

export const revalidate = 60

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const [{ slug }, profile] = await Promise.all([
    params,
    getCompanyProfile(),
  ])
  const article = await getPublicArticleBySlug(slug)
  if (!article) {
    return {
      title: `Artikel tidak ditemukan | ${profile.name || "CompCTHI"}`,
      robots: { index: false, follow: false },
    }
  }

  const title = article.meta_title || article.title
  const description =
    article.meta_description ||
    article.excerpt ||
    `Baca artikel ${article.title} dari ${profile.name || "CompCTHI"}.`

  return {
    title,
    description,
    alternates: { canonical: `/artikel/${encodeURIComponent(article.slug)}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/artikel/${encodeURIComponent(article.slug)}`,
      ...(article.cover_url ? { images: [article.cover_url] } : {}),
      ...(article.published_at
        ? { publishedTime: article.published_at }
        : {}),
    },
  }
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const [{ slug }, profile] = await Promise.all([
    params,
    getCompanyProfile(),
  ])
  const article = await getPublicArticleBySlug(slug)
  if (!article) {
    notFound()
  }
  const related = await getRelatedArticles(article)
  const relatedProducts = (article.article_products ?? [])
    .map(({ products }) => products)
    .filter((product) => product !== null)
  const readingTime = getArticleReadingTime(article.content)
  const html = getSafeArticleHtml(article.content)
  const name = profile.name || "CompCTHI"
  const siteUrl = getSiteUrl()
  const articleUrl = new URL(
    `/artikel/${encodeURIComponent(article.slug)}`,
    siteUrl
  ).toString()
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description:
      article.meta_description ||
      article.excerpt ||
      `Baca artikel ${article.title} dari ${name}.`,
    ...(article.cover_url ? { image: [article.cover_url] } : {}),
    ...(article.published_at ? { datePublished: article.published_at } : {}),
    dateModified: article.published_at || article.created_at,
    mainEntityOfPage: articleUrl,
    publisher: {
      "@type": "Organization",
      name,
      ...(profile.logo_url
        ? { logo: { "@type": "ImageObject", url: profile.logo_url } }
        : {}),
    },
  }

  return (
    <main className="w-full min-w-0 flex-1">
      <JsonLd data={articleJsonLd} />

      <article className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-8 sm:py-12 lg:px-16 [&_img]:max-w-full">
        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-[#e3e8e2] bg-[#f6f8f5] px-4 py-1.5 text-xs font-semibold text-[#14201a] transition hover:border-[#0a5a1a]/35 hover:text-[#0a5a1a] dark:border-[#222c25] dark:bg-[#141b16] dark:text-[#e9f0ea] dark:hover:text-[#98cf93]"
            href="/artikel"
          >
            <ArrowLeft aria-hidden="true" size={14} />
            Kembali ke semua artikel
          </Link>
          <Link
            className="rounded-full px-3 py-1.5 text-xs font-medium text-[#5d6b62] transition hover:text-[#14201a] dark:text-[#9aa89f] dark:hover:text-[#e9f0ea]"
            href="/#artikel"
          >
            Beranda
          </Link>
        </div>

        <header className="mx-auto mt-8 max-w-3xl space-y-5">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#5d6b62] sm:text-sm dark:text-[#9aa89f]">
            {article.categories?.name ? (
              <Link
                className="rounded-full bg-[#dff4dc] px-3.5 py-1 font-semibold text-[#06260c] transition hover:bg-[#c9ecc5] dark:bg-[#17301a] dark:text-[#98cf93]"
                href={`/artikel?kategori=${encodeURIComponent(article.categories.slug)}`}
              >
                {article.categories.name}
              </Link>
            ) : null}
            {article.published_at ? (
              <time
                className="inline-flex items-center gap-1.5"
                dateTime={article.published_at}
              >
                <Calendar aria-hidden="true" size={14} />
                {new Date(article.published_at).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </time>
            ) : null}
            <span className="inline-flex items-center gap-1.5">
              <Clock aria-hidden="true" size={14} />
              {readingTime} menit membaca
            </span>
          </div>

          <h1 className="text-3xl leading-[1.08] font-bold tracking-tight sm:text-4xl lg:text-5xl">
            {article.title}
          </h1>

          {article.excerpt ? (
            <p className="text-base leading-relaxed text-[#5d6b62] sm:text-lg dark:text-[#9aa89f]">
              {article.excerpt}
            </p>
          ) : null}

          {article.article_tags?.length ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {article.article_tags.map(({ tag_id, tags: tag }) =>
                tag ? (
                  <Link
                    className="rounded-full border border-[#e3e8e2] bg-[#f6f8f5] px-3.5 py-1 text-xs font-medium text-[#5d6b62] transition hover:border-[#0a5a1a]/35 hover:text-[#0a5a1a] dark:border-[#222c25] dark:bg-[#141b16] dark:text-[#9aa89f] dark:hover:text-[#98cf93]"
                    href={`/artikel?tag=${encodeURIComponent(tag.slug)}`}
                    key={tag_id}
                  >
                    #{tag.name}
                  </Link>
                ) : null
              )}
            </div>
          ) : null}
        </header>

        {article.cover_url ? (
          <div className="relative mx-auto mt-10 aspect-[16/9] max-w-4xl overflow-hidden rounded-[28px] border border-[#e3e8e2] bg-[#f6f8f5] shadow-[0_16px_42px_rgb(15_61_46/7%)] dark:border-[#222c25] dark:bg-[#141b16]">
            <Image
              alt={article.title}
              className="object-cover"
              fill
              priority
              sizes="(max-width: 896px) 100vw, 896px"
              src={article.cover_url}
            />
          </div>
        ) : null}

        <div
          className="article-content mx-auto mt-10 max-w-3xl [overflow-wrap:anywhere] [&_img]:max-w-full [&_img]:rounded-2xl max-[560px]:text-[0.98rem] max-[560px]:leading-[1.8] max-[560px]:[&_pre]:max-w-full"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </article>

      {relatedProducts.length ? (
        <section className="bg-[#f6f8f5] py-14 sm:py-18 dark:bg-[#111813]">
          <div className="mx-auto w-full max-w-[1600px] space-y-7 px-5 sm:px-8 lg:px-16">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase dark:text-[#98cf93]">
                Rekomendasi Pilihan
              </p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Produk terkait
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {related.length ? (
        <section className="mx-auto w-full max-w-[1600px] space-y-7 px-5 py-14 sm:px-8 sm:py-18 lg:px-16">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase dark:text-[#98cf93]">
              Bacaan Lainnya
            </p>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Artikel terkait
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ArticleCard article={item} key={item.id} />
            ))}
          </div>
        </section>
      ) : null}

    </main>
  )
}
