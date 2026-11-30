import Image from "next/image"
import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Leaf,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from "lucide-react"

import { Separator } from "@/components/ui/separator"

import { getCompanyProfile } from "@/lib/company"
import { parseProductImages } from "@/lib/product-images"
import { getYouTubeVideoId } from "@/lib/product-testimonials"
import { getPublicProductBySlug } from "@/lib/products"

import { formatProductPrice } from "../_components/product-card"
import { ProductImageGallery } from "../_components/product-image-gallery"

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
  const images = parseProductImages(product.image_url)
  const description = product.summary || `Informasi dan harga ${product.name}.`
  return {
    title: `${product.name} | ${profile.name || "CompCTHI"}`,
    description,
    alternates: { canonical: `/produk/${encodeURIComponent(product.slug)}` },
    openGraph: {
      title: product.name,
      description,
      url: `/produk/${encodeURIComponent(product.slug)}`,
      ...(images.length > 0 ? { images } : {}),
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
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-subtle px-4 py-1.5 text-xs font-semibold text-text transition hover:border-primary/40 hover:text-primary"
            href="/produk"
          >
            <ArrowLeft aria-hidden="true" size={14} />
            Kembali ke semua produk
          </Link>
          <Link
            className="rounded-full px-3 py-1.5 text-xs font-medium text-text-muted transition hover:text-text"
            href="/#produk"
          >
            Beranda
          </Link>
        </div>

        <article className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-10">
          <div className="lg:sticky lg:top-24">
            <ProductImageGallery
              images={parseProductImages(product.image_url)}
              productName={product.name}
            />
          </div>

          <div className="flex flex-col gap-5">
            <header className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-[11px] font-semibold tracking-[0.12em] text-primary-soft-foreground uppercase">
                  <Sparkles aria-hidden="true" className="size-3" />
                  Produk Pilihan CTHI
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text-muted">
                  <CheckCircle2 aria-hidden="true" className="size-3.5 text-primary" />
                  Tersedia
                </span>
              </div>

              <h1 className="text-2xl leading-snug font-bold tracking-tight text-text sm:text-3xl">
                {product.name}
              </h1>

              {product.summary ? (
                <p className="text-sm leading-relaxed text-text-muted sm:text-[15px]">
                  {product.summary}
                </p>
              ) : null}
            </header>

            <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="block text-xs font-medium tracking-wider text-text-muted uppercase">
                    Harga Produk
                  </span>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-primary sm:text-[26px]">
                    {formatProductPrice(product.price)}
                  </p>
                </div>
                <span className="rounded-full bg-surface-subtle px-3 py-1 text-xs font-medium text-text-muted">
                  Produk Resmi CTHI
                </span>
              </div>

              {product.order_url || whatsappUrl ? (
                <>
                  <Separator className="my-4" />
                  <div className="flex flex-wrap gap-2.5">
                    {product.order_url ? (
                      <a
                        className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-primary-hover sm:flex-none"
                        href={product.order_url}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        <ShoppingBag aria-hidden="true" size={16} />
                        Pesan produk
                      </a>
                    ) : null}
                    {whatsappUrl ? (
                      <a
                        className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-primary/25 bg-primary-soft px-5 py-2.5 text-sm font-semibold text-primary-soft-foreground transition hover:-translate-y-0.5 hover:bg-primary-soft-hover sm:flex-none"
                        href={whatsappUrl}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        <MessageCircle aria-hidden="true" size={16} />
                        Tanya via WhatsApp
                      </a>
                    ) : null}
                  </div>
                </>
              ) : null}
            </div>

            {product.description ? (
              <div className="w-full rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-lg bg-primary-soft text-primary">
                    <Leaf aria-hidden="true" className="size-4" />
                  </span>
                  <h2 className="text-base font-semibold tracking-tight text-text">
                    Tentang produk
                  </h2>
                </div>
                <Separator className="my-3.5" />
                <p className="text-sm leading-7 whitespace-pre-wrap text-text-muted">
                  {product.description}
                </p>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-xs font-medium text-text-muted">
                <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-primary" />
                <span>Kualitas teruji untuk pertanian</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-xs font-medium text-text-muted">
                <MessageCircle aria-hidden="true" className="size-4 shrink-0 text-primary" />
                <span>Didukung konsultasi tim CTHI</span>
              </div>
            </div>
          </div>
        </article>
      </div>

      {testimonials.length ? (
        <section className="bg-surface py-12 sm:py-16">
          <div className="mx-auto w-full max-w-7xl space-y-7 px-4 sm:px-6 lg:px-8">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.17em] text-primary uppercase">
                Cerita Pelanggan
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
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
                    className="overflow-hidden rounded-[22px] border border-border bg-surface-subtle"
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
                      <div className="flex aspect-video items-center justify-center p-5 text-sm text-text-muted">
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
        <section className="bg-surface-subtle py-12 sm:py-16">
          <div className="mx-auto w-full max-w-7xl space-y-7 px-4 sm:px-6 lg:px-8">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.17em] text-primary uppercase">
                Wawasan Terkait
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
                Artikel terkait produk ini
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <article
                  className="group flex flex-col gap-3 rounded-[22px] border border-border bg-surface p-6 transition duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover"
                  key={article.id}
                >
                  {article.published_at ? (
                    <time
                      className="inline-flex items-center gap-1.5 text-xs text-text-muted"
                      dateTime={article.published_at}
                    >
                      <Calendar aria-hidden="true" size={13} />
                      {new Date(article.published_at).toLocaleDateString(
                        "id-ID",
                        { day: "numeric", month: "long", year: "numeric" }
                      )}
                    </time>
                  ) : null}
                  <h3 className="text-lg leading-snug font-semibold tracking-tight text-text transition-colors group-hover:text-primary">
                    <Link href={`/artikel/${article.slug}`}>
                      {article.title}
                    </Link>
                  </h3>
                  {article.excerpt ? (
                    <p className="line-clamp-3 text-sm leading-relaxed text-text-muted">
                      {article.excerpt}
                    </p>
                  ) : null}
                  <div className="mt-auto border-t border-border/80 pt-3.5">
                    <Link
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-all group-hover:gap-2.5"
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
