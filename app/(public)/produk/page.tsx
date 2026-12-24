import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft, ArrowRight, Package, Search, X } from "lucide-react"

import { JsonLd } from "@/components/json-ld"
import {
  MotionStagger,
  MotionStaggerItem,
} from "@/components/motion"
import { PublicPageHero } from "@/components/public-page-hero"
import { getCompanyProfile } from "@/lib/company"
import { getPublicProducts } from "@/lib/products"
import {
  buildItemListJsonLd,
  buildOrganizationJsonLd,
  buildProductJsonLd,
} from "@/lib/seo"
import { getSiteUrl } from "@/lib/site"

import { ProductCard } from "./_components/product-card"

export const revalidate = 60

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>
}): Promise<Metadata> {
  const [params, profile] = await Promise.all([
    searchParams,
    getCompanyProfile(),
  ])
  const name = profile.name || "CompCTHI"
  const search = (params.q ?? "").trim()
  const page = Number.parseInt(params.page ?? "1", 10)
  const hasFilters = Boolean(search) || (Number.isSafeInteger(page) && page > 1)
  const description = `Jelajahi produk pilihan dari ${name}.`

  return {
    title: `Produk | ${name}`,
    description,
    alternates: { canonical: "/produk" },
    openGraph: {
      title: `Produk | ${name}`,
      description,
      url: "/produk",
      ...(profile.logo_url ? { images: [profile.logo_url] } : {}),
    },
    ...(hasFilters ? { robots: { index: false, follow: true } } : {}),
  }
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>
}) {
  const params = await searchParams
  const search = (params.q ?? "").trim().slice(0, 100)
  const requestedPage = Number.parseInt(params.page ?? "1", 10)
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1
  const [profile, result] = await Promise.all([
    getCompanyProfile(),
    getPublicProducts({ page, pageSize: 12, search, prioritizePinned: true }),
  ])
  const name = profile.name || "CompCTHI"
  const pageCount = Math.max(1, Math.ceil(result.total / 12))
  const siteUrl = getSiteUrl()
  const organizationJsonLd = buildOrganizationJsonLd({ profile, siteUrl })
  const productsListJsonLd = result.data.length
    ? buildItemListJsonLd({
        name: `Katalog Produk ${name}`,
        url: new URL("/produk", siteUrl).toString(),
        items: result.data.map((product) =>
          buildProductJsonLd({
            product,
            companyName: name,
            siteUrl,
            includeContext: false,
          })
        ),
      })
    : null

  function pageHref(targetPage: number) {
    const query = new URLSearchParams()
    if (search) query.set("q", search)
    if (targetPage > 1) query.set("page", String(targetPage))
    const suffix = query.toString()
    return `/produk${suffix ? `?${suffix}` : ""}`
  }

  return (
    <main className="w-full min-w-0 flex-1">
      <JsonLd data={organizationJsonLd} />
      {productsListJsonLd ? <JsonLd data={productsListJsonLd} /> : null}
      <PublicPageHero
        aside={
          <div className="inline-flex items-center gap-3 rounded-2xl border border-hero-border bg-hero-foreground/10 px-5 py-3.5 backdrop-blur-md">
            <span className="grid size-10 place-items-center rounded-xl bg-hero-cta-bg text-hero-cta-foreground">
              <Package aria-hidden="true" size={20} />
            </span>
            <div>
              <strong className="block text-xl leading-none font-bold text-hero-foreground">
                {result.total}
              </strong>
              <span className="mt-1 block text-xs text-hero-foreground/80">
                Produk tersedia
              </span>
            </div>
          </div>
        }
        backHref="/#produk"
        description={`Temukan rangkaian produk pilihan dari ${name} untuk mendukung kesehatan tanah, tanaman, dan hasil panen yang lebih optimal. Produk ramah lingkungan tidak meninggalkan residu dan terbukti aman untuk pertanian berkelanjutan.`}
        eyebrow="Pilihan CTHI"
        title="Produk untuk pertanian"
      />

      <section className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:space-y-8 sm:px-6 sm:py-12 lg:px-8">
        <form
          className="flex flex-col gap-2.5 rounded-2xl border border-border bg-surface-subtle p-3 sm:flex-row sm:items-center sm:p-3.5"
          method="get"
        >
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-text-muted"
              size={17}
            />
            <input
              aria-label="Cari produk"
              className="h-11 w-full rounded-full border border-border bg-surface pr-4 pl-11 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none"
              defaultValue={search}
              maxLength={100}
              name="q"
              placeholder="Cari nama atau manfaat produk..."
            />
          </div>
          <div className="flex items-center gap-2.5">
            <button
              className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover sm:flex-none"
              type="submit"
            >
              Cari Produk
            </button>
            {search ? (
              <Link
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-border bg-surface px-4 text-sm font-medium text-text transition hover:bg-surface-subtle"
                href="/produk"
              >
                <X aria-hidden="true" size={15} />
                Reset
              </Link>
            ) : null}
          </div>
        </form>

        {search ? (
          <p className="text-sm text-text-muted">
            Menampilkan{" "}
            <strong className="font-semibold text-text">{result.total}</strong>{" "}
            produk untuk kata kunci &ldquo;{search}&rdquo;.
          </p>
        ) : null}

        {result.data.length ? (
          <MotionStagger className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {result.data.map((product) => (
              <MotionStaggerItem key={product.id}>
                <ProductCard compact product={product} />
              </MotionStaggerItem>
            ))}
          </MotionStagger>
        ) : (
          <div className="flex flex-col items-center rounded-[24px] border border-dashed border-border bg-surface-subtle/60 px-6 py-16 text-center">
            <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
              <Package aria-hidden="true" size={22} />
            </span>
            <h2 className="text-xl font-semibold tracking-tight text-text">
              Produk tidak ditemukan
            </h2>
            <p className="mt-2 max-w-md text-sm text-text-muted">
              {search
                ? "Coba gunakan kata kunci pencarian lain atau tampilkan semua produk."
                : "Produk pilihan CTHI akan tampil di halaman ini."}
            </p>
            {search ? (
              <Link
                className="mt-5 inline-flex min-h-10 items-center rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
                href="/produk"
              >
                Tampilkan semua produk
              </Link>
            ) : null}
          </div>
        )}

        {result.total > 12 ? (
          <nav
            aria-label="Navigasi halaman produk"
            className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6"
          >
            {page > 1 ? (
              <Link
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-surface px-5 py-2 text-sm font-semibold text-text transition hover:border-primary/40 hover:text-primary"
                href={pageHref(page - 1)}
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
                href={pageHref(page + 1)}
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
