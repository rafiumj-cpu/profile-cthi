import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"

import { PublicArticleCard } from "@/components/public-article-card"
import { PublicProductCard } from "@/components/public-product-card"
import { PublicHeader } from "@/components/public-header"
import { JsonLd } from "@/components/json-ld"
import {
  getArticleReadingTime,
  getPublicArticleBySlug,
  getRelatedArticles,
  getSafeArticleHtml,
} from "@/lib/articles"
import { getCompanyProfile } from "@/lib/company"
import { getSiteUrl } from "@/lib/site"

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
    <div className="flex min-h-svh flex-col overflow-x-clip bg-background font-outfit">
      <JsonLd data={articleJsonLd} />
      <PublicHeader companyName={name} logoUrl={profile.logo_url} />
      <main className="mx-auto w-full min-w-0 max-w-4xl flex-1 px-6 py-12 md:py-16">
        <article className="[&_img]:max-w-full">
          <Link
            className="text-sm text-muted-foreground hover:text-foreground"
            href="/artikel"
          >
            ← Kembali ke artikel
          </Link>
          <header className="mx-auto mt-8 max-w-3xl space-y-5 max-[560px]:gap-[14px]">
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              {article.categories?.name ? (
                <span className="rounded-full bg-muted px-3 py-1">
                  {article.categories.name}
                </span>
              ) : null}
              {article.published_at ? (
                <time dateTime={article.published_at}>
                  {new Date(article.published_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </time>
              ) : null}
              <span>{readingTime} menit membaca</span>
            </div>
            <h1 className="font-heading text-[clamp(2.15rem,5vw,3.75rem)] leading-[1.08] font-semibold tracking-[-0.045em] max-[560px]:text-[clamp(2rem,9vw,2.8rem)] max-[560px]:[overflow-wrap:anywhere]">
              {article.title}
            </h1>
            {article.excerpt ? (
              <p className="text-lg leading-8 text-muted-foreground">
                {article.excerpt}
              </p>
            ) : null}
            {article.article_tags?.length ? (
              <div className="flex flex-wrap gap-2">
                {article.article_tags.map(({ tag_id, tags: tag }) =>
                  tag ? (
                    <Link
                      className="rounded-full border px-3 py-1 text-sm text-muted-foreground hover:bg-muted"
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
            <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-2xl bg-muted">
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
            className="article-content mx-auto mt-10 max-w-3xl [overflow-wrap:anywhere] [&_img]:max-w-full max-[560px]:text-[0.98rem] max-[560px]:leading-[1.8] max-[560px]:[&_pre]:max-w-full"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </article>

        {relatedProducts.length ? (
          <section className="mt-16 min-w-0 space-y-6 border-t pt-10">
            <h2 className="font-heading text-2xl font-semibold">
              Produk terkait
            </h2>
            <div className="grid gap-6 md:grid-cols-3 max-[560px]:grid-cols-1 [&>article]:min-w-0">
              {relatedProducts.map((product) => (
                <PublicProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        ) : null}

        {related.length ? (
          <section className="mt-16 min-w-0 space-y-6 border-t pt-10">
            <h2 className="font-heading text-2xl font-semibold">
              Artikel terkait
            </h2>
            <div className="grid gap-6 md:grid-cols-3 max-[560px]:grid-cols-1 [&>article]:min-w-0">
              {related.map((item) => (
                <PublicArticleCard article={item} key={item.id} />
              ))}
            </div>
          </section>
        ) : null}
      </main>
      <footer className="mt-auto border-t border-[#e3e8e2] px-4 py-6 text-center text-[0.86rem] text-[#5d6b62] dark:border-border dark:text-muted-foreground">
        © {new Date().getFullYear()} {name}
      </footer>
    </div>
  )
}
