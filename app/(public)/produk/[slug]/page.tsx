import Image from "next/image"
import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  MessageCircle,
  ShoppingBag,
  Sprout,
} from "lucide-react"

import { getCompanyProfile } from "@/lib/company"
import { getYouTubeVideoId } from "@/lib/product-testimonials"
import { getPublicProductBySlug } from "@/lib/products"

import { formatProductPrice } from "../_components/product-card"

export const revalidate = 60

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const [{ slug }, profile] = await Promise.all([params, getCompanyProfile()])
  const product = await getPublicProductBySlug(slug)
  if (!product) {
    return {
      title: `Produk tidak ditemukan | ${profile.name || "CompCTHI"}`,
      robots: { index: false, follow: false },
    }
  }
  const description = product.summary || `Informasi dan harga ${product.name}.`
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
  const [{ slug }, profile] = await Promise.all([params, getCompanyProfile()])
  const product = await getPublicProductBySlug(slug)
  if (!product) notFound()

  const whatsappUrl = getWhatsAppUrl(profile.whatsapp, product.name)
  const articles = (product.article_products ?? [])
    .map(({ articles: article }) => article)
    .filter((article) => article !== null)
  const testimonials = [...(product.product_testimonials ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order
  )

  return (
    <main className="w-full min-w-0 flex-1">
      <div className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-8 sm:py-12 lg:px-16">
        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-[#e3e8e2] bg-[#f6f8f5] px-4 py-1.5 text-xs font-semibold text-[#14201a] transition hover:border-[#0a5a1a]/35 hover:text-[#0a5a1a] dark:border-[#222c25] dark:bg-[#141b16] dark:text-[#e9f0ea] dark:hover:text-[#98cf93]"
            href="/produk"
          >
            <ArrowLeft aria-hidden="true" size={14} />
            Kembali ke semua produk
          </Link>
          <Link
            className="rounded-full px-3 py-1.5 text-xs font-medium text-[#5d6b62] transition hover:text-[#14201a] dark:text-[#9aa89f] dark:hover:text-[#e9f0ea]"
            href="/#produk"
          >
            Beranda
          </Link>
        </div>

        <article className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-12">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] border border-[#e3e8e2] bg-[#f6f8f5] shadow-[0_16px_42px_rgb(15_61_46/7%)] dark:border-[#222c25] dark:bg-[#141b16]">
            {product.image_url ? (
              <Image
                alt={product.name}
                className="object-cover"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                src={product.image_url}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#dff4dc] to-[#b8e2b3] p-8 text-center text-[#04430f] dark:from-[#17301a] dark:to-[#0f2112] dark:text-[#98cf93]">
                <Sprout aria-hidden="true" size={40} />
                <span className="text-lg font-semibold">{product.name}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col items-start gap-6">
            <header className="space-y-4">
              <p className="inline-flex items-center rounded-full bg-[#dff4dc] px-3.5 py-1 text-xs font-semibold tracking-[0.14em] text-[#06260c] uppercase dark:bg-[#17301a] dark:text-[#98cf93]">
                Produk Pilihan CTHI
              </p>
              <h1 className="text-3xl leading-[1.08] font-bold tracking-tight sm:text-4xl lg:text-5xl">
                {product.name}
              </h1>
              {product.summary ? (
                <p className="text-base leading-relaxed text-[#5d6b62] sm:text-lg dark:text-[#9aa89f]">
                  {product.summary}
                </p>
              ) : null}
            </header>

            <div className="inline-flex flex-col gap-0.5 rounded-2xl bg-[#f6f8f5] px-5 py-3.5 dark:bg-[#141b16]">
              <span className="text-xs font-medium text-[#5d6b62] dark:text-[#9aa89f]">
                Harga
              </span>
              <p className="text-2xl font-bold tracking-tight text-[#0a5a1a] sm:text-3xl dark:text-[#98cf93]">
                {formatProductPrice(product.price)}
              </p>
            </div>

            {product.order_url || whatsappUrl ? (
              <div className="flex w-full flex-wrap gap-3">
                {product.order_url ? (
                  <a
                    className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-[#0f3d2e] px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#1a5c45] dark:bg-[#dff4dc] dark:text-[#06260c] dark:hover:bg-[#c9ecc5]"
                    href={product.order_url}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <ShoppingBag aria-hidden="true" size={17} />
                    Pesan produk
                  </a>
                ) : null}
                {whatsappUrl ? (
                  <a
                    className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-[#0f3d2e]/25 bg-[#dff4dc] px-6 py-3 text-sm font-semibold text-[#06260c] transition hover:-translate-y-0.5 hover:bg-[#c9ecc5] dark:border-[#98cf93]/30 dark:bg-[#17301a] dark:text-[#dff4dc]"
                    href={whatsappUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <MessageCircle aria-hidden="true" size={17} />
                    Tanya via WhatsApp
                  </a>
                ) : null}
              </div>
            ) : null}

            {product.description ? (
              <div className="w-full rounded-[24px] border border-[#e3e8e2] bg-[#f6f8f5] p-6 sm:p-7 dark:border-[#222c25] dark:bg-[#111813]">
                <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
                  Tentang produk
                </h2>
                <p className="mt-3 text-base leading-8 whitespace-pre-wrap text-[#5d6b62] dark:text-[#9aa89f]">
                  {product.description}
                </p>
              </div>
            ) : null}
          </div>
        </article>
      </div>

      {testimonials.length ? (
        <section className="bg-white py-14 sm:py-18 dark:bg-[#0b100d]">
          <div className="mx-auto w-full max-w-[1600px] space-y-7 px-5 sm:px-8 lg:px-16">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase dark:text-[#98cf93]">
                Cerita Pelanggan
              </p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Testimoni {product.name}
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((testimonial, index) => {
                const videoId = testimonial.video_url
                  ? getYouTubeVideoId(testimonial.video_url)
                  : null

                return (
                  <article
                    className="overflow-hidden rounded-[22px] border border-[#e3e8e2] bg-[#f6f8f5] dark:border-[#222c25] dark:bg-[#141b16]"
                    key={testimonial.id}
                  >
                    {testimonial.image_url ? (
                      <div className="relative aspect-video bg-muted">
                        <Image
                          alt={`Testimoni ${product.name} ${index + 1}`}
                          className="object-contain"
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          src={testimonial.image_url}
                        />
                      </div>
                    ) : videoId ? (
                      <div className="aspect-video">
                        <iframe
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          className="size-full"
                          loading="lazy"
                          referrerPolicy="strict-origin-when-cross-origin"
                          src={`https://www.youtube.com/embed/${videoId}`}
                          title={`Video testimoni ${product.name} ${index + 1}`}
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-video items-center justify-center p-5 text-sm text-muted-foreground">
                        Video testimoni tidak tersedia.
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          </div>
        </section>
      ) : null}

      {articles.length ? (
        <section className="bg-[#f6f8f5] py-14 sm:py-18 dark:bg-[#111813]">
          <div className="mx-auto w-full max-w-[1600px] space-y-7 px-5 sm:px-8 lg:px-16">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase dark:text-[#98cf93]">
                Wawasan Terkait
              </p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Artikel terkait produk ini
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <article
                  className="group flex flex-col gap-3 rounded-[22px] border border-[#e3e8e2] bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-[#0a5a1a]/30 hover:shadow-[0_18px_40px_rgb(15_61_46/10%)] dark:border-[#222c25] dark:bg-[#141b16]"
                  key={article.id}
                >
                  {article.published_at ? (
                    <time
                      className="inline-flex items-center gap-1.5 text-xs text-[#5d6b62] dark:text-[#9aa89f]"
                      dateTime={article.published_at}
                    >
                      <Calendar aria-hidden="true" size={13} />
                      {new Date(article.published_at).toLocaleDateString(
                        "id-ID",
                        { day: "numeric", month: "long", year: "numeric" }
                      )}
                    </time>
                  ) : null}
                  <h3 className="text-lg leading-snug font-semibold tracking-tight transition-colors group-hover:text-[#0a5a1a] dark:group-hover:text-[#98cf93]">
                    <Link href={`/artikel/${article.slug}`}>
                      {article.title}
                    </Link>
                  </h3>
                  {article.excerpt ? (
                    <p className="line-clamp-3 text-sm leading-relaxed text-[#5d6b62] dark:text-[#9aa89f]">
                      {article.excerpt}
                    </p>
                  ) : null}
                  <div className="mt-auto border-t border-[#e3e8e2]/80 pt-3.5 dark:border-[#222c25]">
                    <Link
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0a5a1a] transition-all group-hover:gap-2.5 dark:text-[#98cf93]"
                      href={`/artikel/${article.slug}`}
                    >
                      Baca artikel <ArrowRight aria-hidden="true" size={15} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </main>
  )
}
