import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft, ArrowRight, Package, Search, X } from "lucide-react"

import { PublicPageHero } from "@/components/public-page-hero"
import { getCompanyProfile } from "@/lib/company"
import { getPublicProducts } from "@/lib/products"

import { ProductCard } from "./_components/product-card"

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getCompanyProfile()
  const name = profile.name || "CompCTHI"
  return {
    title: `Produk | ${name}`,
    description: `Jelajahi produk dari ${name}.`,
    alternates: { canonical: "/produk" },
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
    getPublicProducts({ page, pageSize: 9, search }),
  ])
  const name = profile.name || "CompCTHI"
  const pageCount = Math.max(1, Math.ceil(result.total / 9))

  function pageHref(targetPage: number) {
    const query = new URLSearchParams()
    if (search) query.set("q", search)
    if (targetPage > 1) query.set("page", String(targetPage))
    const suffix = query.toString()
    return `/produk${suffix ? `?${suffix}` : ""}`
  }

  return (
    <main className="w-full min-w-0 flex-1">
      <PublicPageHero
        aside={
          <div className="inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-5 py-3.5 backdrop-blur-md">
            <span className="grid size-10 place-items-center rounded-xl bg-[#dff4dc] text-[#06260c]">
              <Package aria-hidden="true" size={20} />
            </span>
            <div>
              <strong className="block text-xl leading-none font-bold text-white">
                {result.total}
              </strong>
              <span className="mt-1 block text-xs text-white/80">
                Produk tersedia
              </span>
            </div>
          </div>
        }
        backHref="/#produk"
        description={`Temukan rangkaian produk pilihan dari ${name} untuk mendukung kesehatan tanah, tanaman, dan hasil panen yang lebih optimal.`}
        eyebrow="Pilihan CTHI"
        title="Produk untuk pertanian"
      />

      <section className="mx-auto w-full max-w-[1600px] space-y-8 px-5 py-12 sm:px-8 sm:py-16 lg:px-16">
        <form
          className="flex flex-col gap-3 rounded-[22px] border border-[#e3e8e2] bg-[#f6f8f5] p-3.5 sm:flex-row sm:items-center sm:p-4 dark:border-[#222c25] dark:bg-[#111813]"
          method="get"
        >
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#5d6b62] dark:text-[#9aa89f]"
              size={17}
            />
            <input
              aria-label="Cari produk"
              className="h-11 w-full rounded-full border border-[#e3e8e2] bg-white pr-4 pl-11 text-sm text-[#14201a] placeholder:text-[#5d6b62] focus:border-[#0a5a1a] focus:outline-none dark:border-[#222c25] dark:bg-[#141b16] dark:text-[#e9f0ea] dark:placeholder:text-[#9aa89f]"
              defaultValue={search}
              maxLength={100}
              name="q"
              placeholder="Cari nama atau manfaat produk..."
            />
          </div>
          <div className="flex items-center gap-2.5">
            <button
              className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center rounded-full bg-[#0f3d2e] px-6 text-sm font-semibold text-white transition hover:bg-[#1a5c45] sm:flex-none dark:bg-[#dff4dc] dark:text-[#06260c] dark:hover:bg-[#c9ecc5]"
              type="submit"
            >
              Cari Produk
            </button>
            {search ? (
              <Link
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-[#e3e8e2] bg-white px-4 text-sm font-medium text-[#14201a] transition hover:bg-[#f6f8f5] dark:border-[#222c25] dark:bg-[#141b16] dark:text-[#e9f0ea]"
                href="/produk"
              >
                <X aria-hidden="true" size={15} />
                Reset
              </Link>
            ) : null}
          </div>
        </form>

        {search ? (
          <p className="text-sm text-[#5d6b62] dark:text-[#9aa89f]">
            Menampilkan{" "}
            <strong className="font-semibold text-[#14201a] dark:text-[#e9f0ea]">
              {result.total}
            </strong>{" "}
            produk untuk kata kunci &ldquo;{search}&rdquo;.
          </p>
        ) : null}

        {result.data.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {result.data.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-[24px] border border-dashed border-[#e3e8e2] bg-[#f6f8f5]/60 px-6 py-16 text-center dark:border-[#222c25] dark:bg-[#111813]/60">
            <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-[#dff4dc] text-[#04430f] dark:bg-[#17301a] dark:text-[#98cf93]">
              <Package aria-hidden="true" size={22} />
            </span>
            <h2 className="text-xl font-semibold tracking-tight">
              Produk tidak ditemukan
            </h2>
            <p className="mt-2 max-w-md text-sm text-[#5d6b62] dark:text-[#9aa89f]">
              {search
                ? "Coba gunakan kata kunci pencarian lain atau tampilkan semua produk."
                : "Produk pilihan CTHI akan tampil di halaman ini."}
            </p>
            {search ? (
              <Link
                className="mt-5 inline-flex min-h-10 items-center rounded-full bg-[#0f3d2e] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1a5c45] dark:bg-[#dff4dc] dark:text-[#06260c]"
                href="/produk"
              >
                Tampilkan semua produk
              </Link>
            ) : null}
          </div>
        )}

        {result.total > 9 ? (
          <nav
            aria-label="Navigasi halaman produk"
            className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e3e8e2] pt-6 dark:border-[#222c25]"
          >
            {page > 1 ? (
              <Link
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#e3e8e2] bg-white px-5 py-2 text-sm font-semibold text-[#14201a] transition hover:border-[#0a5a1a]/40 hover:text-[#0a5a1a] dark:border-[#222c25] dark:bg-[#141b16] dark:text-[#e9f0ea]"
                href={pageHref(page - 1)}
              >
                <ArrowLeft aria-hidden="true" size={15} />
                Sebelumnya
              </Link>
            ) : (
              <span />
            )}
            <span className="rounded-full bg-[#f6f8f5] px-4 py-1.5 text-sm font-medium text-[#5d6b62] dark:bg-[#141b16] dark:text-[#9aa89f]">
              Halaman {page} dari {pageCount}
            </span>
            {page < pageCount ? (
              <Link
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#e3e8e2] bg-white px-5 py-2 text-sm font-semibold text-[#14201a] transition hover:border-[#0a5a1a]/40 hover:text-[#0a5a1a] dark:border-[#222c25] dark:bg-[#141b16] dark:text-[#e9f0ea]"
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
