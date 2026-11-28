import Link from "next/link"
import type { Metadata } from "next"

import { PublicHeader } from "@/components/public-header"
import { PublicProductCard } from "@/components/public-product-card"
import { getCompanyProfile } from "@/lib/company"
import { getPublicProducts } from "@/lib/products"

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
    <div className="flex min-h-svh flex-col overflow-x-clip bg-background font-outfit">
      <PublicHeader companyName={name} logoUrl={profile.logo_url} />
      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 space-y-8 px-6 py-12 md:py-16">
        <header className="space-y-3 rounded-[24px] border border-[#e3e8e2] bg-[radial-gradient(ellipse_at_100%_0%,rgb(152_207_147/18%),transparent_46%),#f6f8f5] p-[clamp(32px,5vw,64px)] dark:border-border dark:bg-[radial-gradient(ellipse_at_100%_0%,rgb(152_207_147/12%),transparent_46%),#111813] max-[760px]:rounded-[19px] max-[760px]:px-[22px] max-[760px]:py-[28px]">
          <p className="text-sm font-medium tracking-[0.18em] text-primary uppercase">
            Katalog
          </p>
          <h1 className="font-heading text-[clamp(2.15rem,5vw,3.75rem)] leading-[1.08] font-semibold tracking-[-0.045em] max-[560px]:text-[clamp(2rem,9vw,2.8rem)] max-[560px]:[overflow-wrap:anywhere]">
            Produk
          </h1>
          <p className="max-w-[680px] leading-[1.75] text-muted-foreground">
            Temukan produk dari {name} dan informasi yang relevan.
          </p>
        </header>

        <form
          className="grid gap-3 rounded-[18px] border border-[#e3e8e2] bg-card p-4 shadow-[0_10px_28px_rgb(20_32_26/4%)] sm:grid-cols-[1fr_auto_auto] dark:border-border max-[760px]:grid-cols-1 max-[760px]:[&>*]:w-full max-[560px]:p-3 [&_input]:max-w-full [&_input]:min-w-0"
          method="get"
        >
          <input
            aria-label="Cari produk"
            className="h-10 rounded-md border bg-background px-3 text-sm"
            defaultValue={search}
            maxLength={100}
            name="q"
            placeholder="Cari produk..."
          />
          <button
            className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            type="submit"
          >
            Cari
          </button>
          {search ? (
            <Link
              className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm hover:bg-muted"
              href="/produk"
            >
              Reset
            </Link>
          ) : null}
        </form>

        {result.data.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-[560px]:grid-cols-1 [&>article]:min-w-0">
            {result.data.map((product) => (
              <PublicProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed py-16 text-center">
            <h2 className="font-heading text-lg font-semibold">
              Produk tidak ditemukan
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Coba ubah kata pencarian.
            </p>
          </div>
        )}

        {result.total > 9 ? (
          <nav
            aria-label="Navigasi halaman produk"
            className="flex items-center justify-between border-t pt-5 max-[760px]:flex-wrap max-[760px]:gap-3"
          >
            {page > 1 ? (
              <Link
                className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
                href={pageHref(page - 1)}
              >
                Produk sebelumnya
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
                href={pageHref(page + 1)}
              >
                Produk berikutnya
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
