import Link from "next/link"
import type { Metadata } from "next"

import { PublicArticleCard } from "@/components/public-article-card"
import { PublicHeader } from "@/components/public-header"
import {
  getArticleCategories,
  getArticleTags,
  getPublicArticles,
} from "@/lib/articles"
import { getCompanyProfile } from "@/lib/company"

export const revalidate = 60

type SearchParams = Record<string, string | string[] | undefined>

function getParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? ""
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

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getCompanyProfile()
  const name = profile.name || "CompCTHI"
  return {
    title: `Artikel | ${name}`,
    description: `Artikel edukasi dan informasi dari ${name}.`,
    alternates: { canonical: "/artikel" },
    openGraph: {
      title: `Artikel | ${name}`,
      description: `Artikel edukasi dan informasi dari ${name}.`,
      url: "/artikel",
    },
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
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0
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

  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-background font-outfit">
      <PublicHeader companyName={name} logoUrl={profile.logo_url} />
      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 space-y-8 px-6 py-12 md:py-16">
        <header className="space-y-3 rounded-[24px] border border-[#e3e8e2] bg-[radial-gradient(ellipse_at_100%_0%,rgb(152_207_147/18%),transparent_46%),#f6f8f5] p-[clamp(32px,5vw,64px)] dark:border-border dark:bg-[radial-gradient(ellipse_at_100%_0%,rgb(152_207_147/12%),transparent_46%),#111813] max-[760px]:rounded-[19px] max-[760px]:px-[22px] max-[760px]:py-[28px]">
          <p className="text-sm font-medium tracking-[0.18em] text-primary uppercase">
            Wawasan &amp; Edukasi
          </p>
          <h1 className="font-heading text-[clamp(2.15rem,5vw,3.75rem)] leading-[1.08] font-semibold tracking-[-0.045em] max-[560px]:text-[clamp(2rem,9vw,2.8rem)] max-[560px]:[overflow-wrap:anywhere]">
            Artikel
          </h1>
          <p className="max-w-[680px] leading-[1.75] text-muted-foreground">
            Informasi, edukasi, dan kabar terbaru dari {name}.
          </p>
        </header>

        <form
          className="grid gap-3 rounded-[18px] border border-[#e3e8e2] bg-card p-4 shadow-[0_10px_28px_rgb(20_32_26/4%)] md:grid-cols-[1fr_12rem_12rem_auto_auto] dark:border-border max-[760px]:grid-cols-1 max-[760px]:[&>*]:w-full max-[560px]:p-3 [&_input]:max-w-full [&_input]:min-w-0 [&_select]:max-w-full [&_select]:min-w-0"
          method="get"
        >
          <input
            aria-label="Cari judul artikel"
            className="h-10 rounded-md border bg-background px-3 text-sm"
            defaultValue={search}
            maxLength={100}
            name="q"
            placeholder="Cari artikel..."
          />
          <select
            aria-label="Filter kategori"
            className="h-10 rounded-md border bg-background px-3 text-sm"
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
            className="h-10 rounded-md border bg-background px-3 text-sm"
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
            className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            type="submit"
          >
            Cari
          </button>
          {search || category || tag ? (
            <Link
              className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm hover:bg-muted"
              href="/artikel"
            >
              Reset
            </Link>
          ) : null}
        </form>

        {result.articles.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-[560px]:grid-cols-1 [&>article]:min-w-0">
            {result.articles.map((article) => (
              <PublicArticleCard article={article} key={article.id} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed py-16 text-center">
            <h2 className="font-heading text-lg font-semibold">
              Artikel tidak ditemukan
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Coba ubah kata pencarian atau filter yang dipilih.
            </p>
          </div>
        )}

        {result.total > 9 ? (
          <nav
            aria-label="Navigasi halaman artikel"
            className="flex items-center justify-between border-t pt-5 max-[760px]:flex-wrap max-[760px]:gap-3"
          >
            {page > 1 ? (
              <Link
                className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
                href={pageHref(page - 1, filters)}
              >
                Artikel sebelumnya
              </Link>
            ) : (
              <span />
            )}
            <span className="text-sm text-muted-foreground">
              Halaman {page} dari {pageCount}
            </span>
            {page < pageCount ? (
              <Link
                className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
                href={pageHref(page + 1, filters)}
              >
                Artikel berikutnya
              </Link>
            ) : (
              <span />
            )}
          </nav>
        ) : null}
      </main>
      <footer className="mt-auto border-t border-[#e3e8e2] px-4 py-6 text-center text-[0.86rem] text-[#5d6b62] dark:border-border dark:text-muted-foreground">
        © {new Date().getFullYear()} {name}
      </footer>
    </div>
  )
}
