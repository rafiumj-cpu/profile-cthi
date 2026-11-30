import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { ArrowUpRight, PlayCircle } from "lucide-react"

import { PublicPageHero } from "@/components/public-page-hero"
import { getPublicActivityBySlug } from "@/lib/activities"
import { getCompanyProfile } from "@/lib/company"

import { ProductCard } from "../../produk/_components/product-card"
import {
  ActivityPhotoSlider,
  type ActivitySliderPhoto,
} from "../_components/activity-photo-slider"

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

  const sliderPhotos: ActivitySliderPhoto[] = []
  const seenUrls = new Set<string>()

  if (activity.cover_url) {
    seenUrls.add(activity.cover_url)
    sliderPhotos.push({
      id: "cover",
      url: activity.cover_url,
      caption: activity.title,
    })
  }

  for (const photo of activity.photos) {
    if (seenUrls.has(photo.url)) continue
    seenUrls.add(photo.url)
    sliderPhotos.push({
      id: photo.id,
      url: photo.url,
      caption: photo.caption || undefined,
    })
  }

  const heroBadges = [
    formattedDate,
    ...(activity.location ? [activity.location] : []),
    ...(sliderPhotos.length > 1
      ? [`${sliderPhotos.length} foto dokumentasi`]
      : []),
  ]

  return (
    <main className="w-full min-w-0 flex-1">
      <PublicPageHero
        aside={
          activity.video_url ? (
            <a
              className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-hero-cta-bg px-6 py-3 text-sm font-semibold text-hero-cta-foreground shadow-elevated transition hover:-translate-y-0.5 hover:bg-hero-cta-hover"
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

      <article className="mx-auto w-full max-w-7xl space-y-8 px-4 py-10 sm:px-6 sm:py-12 lg:px-8 [&_img]:max-w-full">
        {sliderPhotos.length ? (
          <ActivityPhotoSlider
            intervalMs={6000}
            photos={sliderPhotos}
            title={activity.title}
          />
        ) : null}

        {activity.description || activity.video_url ? (
          <div className="mx-auto max-w-5xl space-y-5 rounded-[26px] border border-border bg-surface p-6 sm:p-8">
            {activity.description ? (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold tracking-[0.17em] text-primary uppercase">
                  Ringkasan Kegiatan
                </p>
                <p className="text-sm leading-7 whitespace-pre-line text-text-muted sm:text-[15px] sm:leading-7">
                  {activity.description}
                </p>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <Link
                className="text-sm font-semibold text-text-muted transition hover:text-primary"
                href="/#kegiatan"
              >
                ← Kembali ke Beranda
              </Link>
              {activity.video_url ? (
                <a
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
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
      </article>

      {relatedProducts.length ? (
        <section className="bg-surface-subtle py-12 sm:py-16">
          <div className="mx-auto w-full max-w-7xl space-y-7 px-4 sm:px-6 lg:px-8">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.17em] text-primary uppercase">
                Rekomendasi Pilihan
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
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
