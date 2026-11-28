import Image from "next/image"
import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { MessageCircle, ShoppingBag } from "lucide-react"

import { PublicHeader } from "@/components/public-header"
import { formatProductPrice } from "@/components/public-product-card"
import { Button } from "@/components/ui/button"
import { getCompanyProfile } from "@/lib/company"
import { getPublicProductBySlug } from "@/lib/products"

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
  const product = await getPublicProductBySlug(slug)
  if (!product) {
    return {
      title: `Produk tidak ditemukan | ${profile.name || "CompCTHI"}`,
      robots: { index: false, follow: false },
    }
  }
  const description =
    product.summary || `Informasi dan harga ${product.name}.`
  return {
    title: `${product.name} | ${profile.name || "CompCTHI"}`,
    description,
    alternates: { canonical: `/produk/${encodeURIComponent(product.slug)}` },
    openGraph: {
      title: product.name,
      description,
      url: `/produk/${encodeURIComponent(product.slug)}`,
      ...(product.image_url ? { images: [product.image_url] } : {}),
    },
  }
}

function getWhatsAppUrl(phone: string | null, productName: string) {
  if (!phone) return null
  let number = phone.replace(/\D/g, "")
  if (number.startsWith("0")) number = `62${number.slice(1)}`
  else if (number.startsWith("8")) number = `62${number}`
  if (number.length < 8) return null

  const message = `Halo, saya tertarik dengan produk ${productName}.`
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const [{ slug }, profile] = await Promise.all([
    params,
    getCompanyProfile(),
  ])
  const product = await getPublicProductBySlug(slug)
  if (!product) notFound()

  const name = profile.name || "CompCTHI"
  const whatsappUrl = getWhatsAppUrl(profile.whatsapp, product.name)
  const articles = (product.article_products ?? [])
    .map(({ articles: article }) => article)
    .filter((article) => article !== null)

  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-background font-outfit">
      <PublicHeader companyName={name} logoUrl={profile.logo_url} />
      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-6 py-12 md:py-16">
        <Link
          className="text-sm text-muted-foreground hover:text-foreground"
          href="/produk"
        >
          ← Kembali ke produk
        </Link>
        <article className="mt-8 grid gap-10 md:grid-cols-2 md:items-start [&_img]:max-w-full">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
            {product.image_url ? (
              <Image
                alt={product.name}
                className="object-cover"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                src={product.image_url}
              />
            ) : (
              <div className="flex h-full items-center justify-center font-heading text-muted-foreground">
                {product.name}
              </div>
            )}
          </div>
          <div className="space-y-6">
            <header className="space-y-4 max-[560px]:gap-[14px]">
              <p className="text-sm font-medium tracking-[0.18em] text-primary uppercase">
                Produk
              </p>
              <h1 className="font-heading text-[clamp(2.15rem,5vw,3.75rem)] leading-[1.08] font-semibold tracking-[-0.045em] max-[560px]:text-[clamp(2rem,9vw,2.8rem)] max-[560px]:[overflow-wrap:anywhere]">
                {product.name}
              </h1>
              {product.summary ? (
                <p className="text-lg leading-8 text-muted-foreground">
                  {product.summary}
                </p>
              ) : null}
              <p className="text-2xl font-semibold text-primary">
                {formatProductPrice(product.price)}
              </p>
            </header>
            <div className="flex flex-wrap gap-3">
              {product.order_url ? (
                <Button
                  nativeButton={false}
                  render={
                    <a
                      href={product.order_url}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  }
                >
                  <ShoppingBag aria-hidden="true" />
                  Pesan produk
                </Button>
              ) : null}
              {whatsappUrl ? (
                <Button
                  nativeButton={false}
                  render={
                    <a
                      href={whatsappUrl}
                      rel="noopener noreferrer"
                      target="_blank"
                    />
                  }
                  variant="outline"
                >
                  <MessageCircle aria-hidden="true" />
                  Tanya via WhatsApp
                </Button>
              ) : null}
            </div>
            {product.description ? (
              <div className="border-t pt-6">
                <h2 className="font-heading text-xl font-semibold">
                  Tentang produk
                </h2>
                <p className="mt-3 whitespace-pre-wrap leading-7 text-muted-foreground">
                  {product.description}
                </p>
              </div>
            ) : null}
          </div>
        </article>

        {articles.length ? (
          <section className="mt-16 min-w-0 space-y-6 border-t pt-10">
            <h2 className="font-heading text-2xl font-semibold">
              Artikel terkait produk ini
            </h2>
            <div className="grid gap-6 md:grid-cols-3 max-[560px]:grid-cols-1 [&>article]:min-w-0">
              {articles.map((article) => (
                <article
                  className="rounded-xl border bg-card p-5"
                  key={article.id}
                >
                  {article.published_at ? (
                    <time
                      className="text-xs text-muted-foreground"
                      dateTime={article.published_at}
                    >
                      {new Date(article.published_at).toLocaleDateString(
                        "id-ID",
                        { day: "numeric", month: "long", year: "numeric" }
                      )}
                    </time>
                  ) : null}
                  <h3 className="mt-2 font-heading text-lg font-semibold">
                    <Link
                      className="hover:text-primary"
                      href={`/artikel/${article.slug}`}
                    >
                      {article.title}
                    </Link>
                  </h3>
                  {article.excerpt ? (
                    <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                      {article.excerpt}
                    </p>
                  ) : null}
                </article>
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
