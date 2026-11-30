import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { ArrowUpRight, PlayCircle } from "lucide-react"

import { PublicPageHero } from "@/components/public-page-hero"
import { getPublicActivityBySlug } from "@/lib/activities"
import { getCompanyProfile } from "@/lib/company"

import { ProductCard } from "../../produk/_components/product-card"
import { ActivityGalleryLightbox } from "../_components/activity-gallery-lightbox"

export const revalidate = 60

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const [{ slug }, profile] = await Promise.all([params, getCompanyProfile()])
  const activity = await getPublicActivityBySlug(slug)
  if (!activity) {
    return {
      title: `Kegiatan tidak ditemukan | ${profile.name || "CompCTHI"}`,
      robots: { index: false, follow: false },
    }
  }

  const description =
    activity.description?.replace(/\s+/g, " ").slice(0, 160) ||
    `Dokumentasi ${activity.title} dari ${profile.name || "CompCTHI"}.`
  return {
    title: `${activity.title} | ${profile.name || "CompCTHI"}`,
    description,
    alternates: { canonical: `/kegiatan/${encodeURIComponent(activity.slug)}` },
    openGraph: {
      type: "article",
      title: activity.title,
      description,
      url: `/kegiatan/${encodeURIComponent(activity.slug)}`,
      ...(activity.cover_url ? { images: [activity.cover_url] } : {}),
    },
  }
}

export default async function ActivityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const activity = await getPublicActivityBySlug(slug)
  if (!activity) notFound()
  const relatedProducts = (activity.activity_products ?? [])
    .map(({ products }) => products)
    .filter((product) => product !== null)

  const formattedDate = new Date(
    `${activity.event_date}T00:00:00`
  ).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  const heroBadges = [
    formattedDate,
    ...(activity.location ? [activity.location] : []),
    ...(activity.photos.length
      ? [`${activity.photos.length} foto galeri`]
      : []),
  ]

  return (
    <main className="w-full min-w-0 flex-1">
      <PublicPageHero
        aside={
          activity.video_url ? (
            <a
              className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#dff4dc] px-6 py-3 text-sm font-semibold text-[#06260c] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#c9ecc5]"
              href={activity.video_url}
              rel="noopener noreferrer"
              target="_blank"
            >
              <PlayCircle aria-hidden="true" size={18} />
              Tonton Video Kegiatan
              <ArrowUpRight aria-hidden="true" size={16} />
            </a>
          ) : null
        }
        backHref="/kegiatan"
        backLabel="Kembali ke Semua Kegiatan"
        badges={heroBadges}
        eyebrow="Dokumentasi Kegiatan"
        title={activity.title}
      />

      <article className="mx-auto w-full max-w-[1600px] space-y-12 px-5 py-12 sm:px-8 sm:py-16 lg:px-16 [&_img]:max-w-full">
        {activity.cover_url ? (
          <div className="relative mx-auto aspect-[16/9] max-w-5xl overflow-hidden rounded-[28px] border border-[#e3e8e2] bg-[#f6f8f5] shadow-[0_16px_42px_rgb(15_61_46/7%)] dark:border-[#222c25] dark:bg-[#141b16]">
            <Image
              alt={activity.title}
              className="object-cover"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
              src={activity.cover_url}
            />
          </div>
        ) : null}

        {activity.description || activity.video_url ? (
          <div className="mx-auto max-w-4xl space-y-6 rounded-[26px] border border-[#e3e8e2] bg-white p-6 sm:p-9 dark:border-[#222c25] dark:bg-[#141b16]">
            {activity.description ? (
              <div className="space-y-3">
                <p className="text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase dark:text-[#98cf93]">
                  Ringkasan Kegiatan
                </p>
                <p className="text-base leading-8 whitespace-pre-line text-[#5d6b62] dark:text-[#9aa89f]">
                  {activity.description}
                </p>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e3e8e2] pt-5 dark:border-[#222c25]">
              <Link
                className="text-sm font-semibold text-[#5d6b62] transition hover:text-[#0a5a1a] dark:text-[#9aa89f] dark:hover:text-[#98cf93]"
                href="/#kegiatan"
              >
                ← Kembali ke Beranda
              </Link>
              {activity.video_url ? (
                <a
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#0f3d2e] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1a5c45] dark:bg-[#dff4dc] dark:text-[#06260c]"
                  href={activity.video_url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <PlayCircle aria-hidden="true" size={16} />
                  Tonton video kegiatan
                </a>
              ) : null}
            </div>
          </div>
        ) : null}

        {activity.photos.length ? (
          <section className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase dark:text-[#98cf93]">
                Momen Lapangan
              </p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Galeri foto
              </h2>
              <p className="text-sm text-[#5d6b62] dark:text-[#9aa89f]">
                Pilih foto untuk melihat dokumentasi dalam ukuran penuh.
              </p>
            </div>
            <ActivityGalleryLightbox
              photos={activity.photos}
              title={activity.title}
            />
          </section>
        ) : null}
      </article>

      {relatedProducts.length ? (
        <section className="bg-[#f6f8f5] py-14 sm:py-18 dark:bg-[#111813]">
          <div className="mx-auto w-full max-w-[1600px] space-y-7 px-5 sm:px-8 lg:px-16">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase dark:text-[#98cf93]">
                Rekomendasi Pilihan
              </p>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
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
    </main>
  )
}
