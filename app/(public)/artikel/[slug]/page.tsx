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

      <article className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 [&_img]:max-w-full">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-2.5 text-sm">
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-subtle px-4 py-1.5 text-xs font-semibold text-text transition hover:border-primary/40 hover:text-primary"
            href="/artikel"
          >
            <ArrowLeft aria-hidden="true" size={14} />
            Kembali ke semua artikel
          </Link>
          <Link
            className="rounded-full px-3 py-1.5 text-xs font-medium text-text-muted transition hover:text-text"
            href="/#artikel"
          >
            Beranda
          </Link>
        </div>

        <section className="mx-auto mt-6 max-w-4xl overflow-hidden rounded-[26px] border border-border bg-surface shadow-surface">
          {article.cover_url ? (
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-subtle">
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

          <header className="space-y-3 p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-text-muted">
              {article.categories?.name ? (
                <Link
                  className="rounded-full bg-primary-soft px-3 py-1 font-semibold text-primary-soft-foreground transition hover:bg-primary-soft-hover"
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
                  <Calendar aria-hidden="true" size={13} />
                  {new Date(article.published_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </time>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                <Clock aria-hidden="true" size={13} />
                {readingTime} menit membaca
              </span>
            </div>

            <h1 className="text-xl leading-snug font-bold tracking-tight text-text sm:text-2xl lg:text-[28px]">
              {article.title}
            </h1>

            {article.excerpt ? (
              <p className="text-sm leading-relaxed text-text-muted sm:text-[15px]">
                {article.excerpt}
              </p>
            ) : null}

            {article.article_tags?.length ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {article.article_tags.map(({ tag_id, tags: tag }) =>
                  tag ? (
                    <Link
                      className="rounded-full border border-border bg-surface-subtle px-3 py-0.5 text-xs font-medium text-text-muted transition hover:border-primary/40 hover:text-primary"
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
        </section>

        <div
          className="article-content mx-auto mt-6 max-w-4xl rounded-[24px] border border-border bg-surface p-5 text-sm leading-7 sm:p-7 sm:text-[15px] sm:leading-7 [overflow-wrap:anywhere] [&_img]:max-w-full [&_img]:rounded-2xl max-[560px]:[&_pre]:max-w-full"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </article>

      {relatedProducts.length ? (
        <section className="bg-surface-subtle py-12 sm:py-16">
          <div className="mx-auto w-full max-w-7xl space-y-7 px-4 sm:px-6 lg:px-8">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.17em] text-primary uppercase">
                Rekomendasi Pilihan
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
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
        <section className="mx-auto w-full max-w-7xl space-y-7 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-[0.17em] text-primary uppercase">
              Bacaan Lainnya
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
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
