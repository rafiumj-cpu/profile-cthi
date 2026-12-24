import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft, ArrowRight, BookOpen, Search, X } from "lucide-react"

import { JsonLd } from "@/components/json-ld"
import {
  MotionStagger,
  MotionStaggerItem,
} from "@/components/motion"
import { PublicPageHero } from "@/components/public-page-hero"
import {
  getArticleCategories,
  getArticleTags,
  getPublicArticles,
} from "@/lib/articles"
import { getCompanyProfile } from "@/lib/company"
import {
  buildArticleJsonLd,
  buildItemListJsonLd,
  buildOrganizationJsonLd,
} from "@/lib/seo"
import { getSiteUrl } from "@/lib/site"

import { ArticleCard } from "./_components/article-card"

export const revalidate = 60

type SearchParams = Record<string, string | string[] | undefined>

function getParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

function pageHref(
  page: number,
  filters: { q: string; category: string; tag: string }
) {
  const query = new URLSearchParams()
  if (filters.q) query.set("q", filters.q)
  if (filters.category) query.set("kategori", filters.category)
  if (filters.tag) query.set("tag", filters.tag)
  if (page > 1) query.set("page", String(page))
  const suffix = query.toString()
  return `/artikel${suffix ? `?${suffix}` : ""}`
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}): Promise<Metadata> {
  const [params, profile] = await Promise.all([
    searchParams,
    getCompanyProfile(),
  ])
  const name = profile.name || "CompCTHI"
  const q = getParam(params.q).trim()
  const category = getParam(params.kategori).trim()
  const tag = getParam(params.tag).trim()
  const page = Number.parseInt(getParam(params.page) || "1", 10)
  const hasFilters =
    Boolean(q || category || tag) || (Number.isSafeInteger(page) && page > 1)

  return {
    title: `Artikel | ${name}`,
    description: `Artikel edukasi dan informasi dari ${name}.`,
    alternates: { canonical: "/artikel" },
    openGraph: {
      title: `Artikel | ${name}`,
      description: `Artikel edukasi dan informasi dari ${name}.`,
      url: "/artikel",
      ...(profile.logo_url ? { images: [profile.logo_url] } : {}),
    },
    ...(hasFilters ? { robots: { index: false, follow: true } } : {}),
  }
}

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const search = getParam(params.q).trim().slice(0, 100)
  const category = getParam(params.kategori).slice(0, 180)
  const tag = getParam(params.tag).slice(0, 180)
  const requestedPage = Number.parseInt(getParam(params.page) || "1", 10)
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1
  const [profile, categories, tags, result] = await Promise.all([
    getCompanyProfile(),
    getArticleCategories(),
    getArticleTags(),
    getPublicArticles({
      page,
      pageSize: 9,
      search,
      category,
      tag,
    }),
  ])
  const name = profile.name || "CompCTHI"
  const pageCount = Math.max(1, Math.ceil(result.total / 9))
  const filters = { q: search, category, tag }
  const hasFilters = Boolean(search || category || tag)
  const siteUrl = getSiteUrl()
  const organizationJsonLd = buildOrganizationJsonLd({ profile, siteUrl })
  const articlesListJsonLd = result.articles.length
    ? buildItemListJsonLd({
        name: `Artikel ${name}`,
        url: new URL("/artikel", siteUrl).toString(),
        items: result.articles.map((article) =>
          buildArticleJsonLd({
            article,
            companyName: name,
            logoUrl: profile.logo_url,
            siteUrl,
            includeContext: false,
          })
        ),
      })
    : null

  return (
    <main className="w-full min-w-0 flex-1">
      <JsonLd data={organizationJsonLd} />
      {articlesListJsonLd ? <JsonLd data={articlesListJsonLd} /> : null}
      <PublicPageHero
        aside={
          <div className="inline-flex items-center gap-3 rounded-2xl border border-hero-border bg-hero-foreground/10 px-5 py-3.5 backdrop-blur-md">
            <span className="grid size-10 place-items-center rounded-xl bg-hero-cta-bg text-hero-cta-foreground">
              <BookOpen aria-hidden="true" size={20} />
            </span>
            <div>
              <strong className="block text-xl leading-none font-bold text-hero-foreground">
                {result.total}
              </strong>
              <span className="mt-1 block text-xs text-hero-foreground/80">
                Artikel diterbitkan
              </span>
            </div>
          </div>
        }
        backHref="/#artikel"
        description={`Informasi, panduan praktik budidaya ramah lingkungan, dan kabar terbaru dari ${name}.`}
        eyebrow="Wawasan & Edukasi"
        title="Belajar bersama CTHI"
      />

      <section className="mx-auto w-full max-w-7xl space-y-8 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="space-y-4 rounded-[22px] border border-border bg-surface-subtle p-4 sm:p-5">
          <form
            className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_12.5rem_12.5rem_auto_auto]"
            method="get"
          >
            <div className="relative min-w-0">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-text-muted"
                size={17}
              />
              <input
                aria-label="Cari judul artikel"
                className="h-11 w-full rounded-full border border-border bg-surface pr-4 pl-11 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none"
                defaultValue={search}
                maxLength={100}
                name="q"
                placeholder="Cari artikel edukasi..."
              />
            </div>

            <select
              aria-label="Filter kategori"
              className="h-11 rounded-full border border-border bg-surface px-4 text-sm text-text focus:border-primary focus:outline-none"
              defaultValue={category}
              name="kategori"
            >
              <option value="">Semua kategori</option>
              {categories.map((item) => (
                <option key={item.id} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter tag"
              className="h-11 rounded-full border border-border bg-surface px-4 text-sm text-text focus:border-primary focus:outline-none"
              defaultValue={tag}
              name="tag"
            >
              <option value="">Semua tag</option>
              {tags.map((item) => (
                <option key={item.id} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>

            <button
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
              type="submit"
            >
              Cari
            </button>

            {hasFilters ? (
              <Link
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-border bg-surface px-4 text-sm font-medium text-text transition hover:bg-surface-subtle"
                href="/artikel"
              >
                <X aria-hidden="true" size={15} />
                Reset
              </Link>
            ) : null}
          </form>

          {categories.length > 0 ? (
            <nav
              aria-label="Filter cepat kategori artikel"
              className="flex flex-wrap items-center gap-2 border-t border-border/80 pt-3.5"
            >
              <Link
                aria-current={!category ? "page" : undefined}
                className={`inline-flex min-h-8 items-center rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                  !category
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-surface text-text-muted hover:border-primary/40 hover:text-primary"
                }`}
                href={pageHref(1, { q: search, category: "", tag })}
              >
                Semua kategori
              </Link>
              {categories.map((item) => {
                const active = category === item.slug
                return (
                  <Link
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-8 items-center rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-surface text-text-muted hover:border-primary/40 hover:text-primary"
                    }`}
                    href={pageHref(1, { q: search, category: item.slug, tag })}
                    key={item.id}
                  >
                    {item.name}
                  </Link>
                )
              })}
            </nav>
          ) : null}
        </div>

        {hasFilters ? (
          <p className="text-sm text-text-muted">
            Menampilkan{" "}
            <strong className="font-semibold text-text">{result.total}</strong>{" "}
            artikel sesuai filter yang dipilih.
          </p>
        ) : null}

        {result.articles.length ? (
          <MotionStagger className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {result.articles.map((article) => (
              <MotionStaggerItem key={article.id}>
                <ArticleCard article={article} compact />
              </MotionStaggerItem>
            ))}
          </MotionStagger>
        ) : (
          <div className="flex flex-col items-center rounded-[24px] border border-dashed border-border bg-surface-subtle/60 px-6 py-16 text-center">
            <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
              <BookOpen aria-hidden="true" size={22} />
            </span>
            <h2 className="text-xl font-semibold tracking-tight text-text">
              Artikel tidak ditemukan
            </h2>
            <p className="mt-2 max-w-md text-sm text-text-muted">
              {hasFilters
                ? "Coba ubah kata pencarian atau filter kategori/tag yang dipilih."
                : "Artikel edukasi terbaru akan tampil di halaman ini."}
            </p>
            {hasFilters ? (
              <Link
                className="mt-5 inline-flex min-h-10 items-center rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
                href="/artikel"
              >
                Tampilkan semua artikel
              </Link>
            ) : null}
          </div>
        )}

        {result.total > 9 ? (
          <nav
            aria-label="Navigasi halaman artikel"
            className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6"
          >
            {page > 1 ? (
              <Link
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-surface px-5 py-2 text-sm font-semibold text-text transition hover:border-primary/40 hover:text-primary"
                href={pageHref(page - 1, filters)}
              >
                <ArrowLeft aria-hidden="true" size={15} />
                Sebelumnya
              </Link>
            ) : (
              <span />
            )}
            <span className="rounded-full bg-surface-subtle px-4 py-1.5 text-sm font-medium text-text-muted">
              Halaman {page} dari {pageCount}
            </span>
            {page < pageCount ? (
              <Link
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-surface px-5 py-2 text-sm font-semibold text-text transition hover:border-primary/40 hover:text-primary"
                href={pageHref(page + 1, filters)}
              >
                Berikutnya
                <ArrowRight aria-hidden="true" size={15} />
              </Link>
            ) : (
              <span />
            )}
          </nav>
        ) : null}
      </section>

    </main>
  )
}
