import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Camera,
  MapPin,
  PlayCircle,
} from "lucide-react"

import { JsonLd } from "@/components/json-ld"
import { getPublicActivityBySlug } from "@/lib/activities"
import { getCompanyProfile } from "@/lib/company"
import { getOrganizationId } from "@/lib/seo"
import { getSiteUrl } from "@/lib/site"

import { RelatedProductsSection } from "../../_components/related-products-section"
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
  const [{ slug }, profile] = await Promise.all([params, getCompanyProfile()])
  const activity = await getPublicActivityBySlug(slug)
  if (!activity) notFound()
  const relatedProducts = (activity.activity_products ?? [])
    .map(({ products }) => products)
    .filter((product) => product !== null)
  const name = profile.name || "CompCTHI"
  const siteUrl = getSiteUrl()
  const activityUrl = new URL(
    `/kegiatan/${encodeURIComponent(activity.slug)}`,
    siteUrl
  ).toString()
  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: activity.title,
    startDate: activity.event_date,
    description:
      activity.description?.replace(/\s+/g, " ").slice(0, 200) ||
      `Dokumentasi kegiatan ${activity.title} bersama ${name}.`,
    ...(activity.cover_url ? { image: [activity.cover_url] } : {}),
    ...(activity.location
      ? {
          location: {
            "@type": "Place",
            name: activity.location,
          },
        }
      : {}),
    organizer: {
      "@type": "Organization",
      "@id": getOrganizationId(siteUrl),
      name,
    },
    url: activityUrl,
  }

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

  return (
    <main className="w-full min-w-0 flex-1">
      <JsonLd data={eventJsonLd} />
      <article className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 [&_img]:max-w-full">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-2.5 text-sm">
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-subtle px-4 py-1.5 text-xs font-semibold text-text transition hover:border-primary/40 hover:text-primary"
            href="/kegiatan"
          >
            <ArrowLeft aria-hidden="true" size={14} />
            Kembali ke semua kegiatan
          </Link>
          <Link
            className="rounded-full px-3 py-1.5 text-xs font-medium text-text-muted transition hover:text-text"
            href="/#kegiatan"
          >
            Beranda
          </Link>
        </div>

        <section className="mx-auto mt-6 max-w-4xl overflow-hidden rounded-[26px] border border-border bg-surface shadow-surface">
          {sliderPhotos.length ? (
            <ActivityPhotoSlider
              framed
              intervalMs={6000}
              photos={sliderPhotos}
              title={activity.title}
            />
          ) : null}

          <header className="space-y-3 p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 font-semibold text-primary-soft-foreground">
                  <Calendar aria-hidden="true" size={13} />
                  {formattedDate}
                </span>
                {activity.location ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-3 py-1 font-medium text-text-muted">
                    <MapPin aria-hidden="true" className="text-primary" size={13} />
                    {activity.location}
                  </span>
                ) : null}
                {sliderPhotos.length > 1 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-3 py-1 font-medium text-text-muted">
                    <Camera aria-hidden="true" size={13} />
                    {sliderPhotos.length} foto
                  </span>
                ) : null}
              </div>

              {activity.video_url ? (
                <a
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover"
                  href={activity.video_url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <PlayCircle aria-hidden="true" size={14} />
                  Tonton Video
                  <ArrowUpRight aria-hidden="true" size={13} />
                </a>
              ) : null}
            </div>

            <h1 className="text-xl leading-snug font-bold tracking-tight text-text sm:text-2xl lg:text-[28px]">
              {activity.title}
            </h1>
          </header>
        </section>

        {activity.description || activity.video_url ? (
          <div className="mx-auto mt-6 max-w-4xl space-y-4 rounded-[24px] border border-border bg-surface p-5 sm:p-7">
            {activity.description ? (
              <div className="space-y-2">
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
                className="text-xs font-semibold text-text-muted transition hover:text-primary sm:text-sm"
                href="/#kegiatan"
              >
                ← Kembali ke Beranda
              </Link>
              {activity.video_url ? (
                <a
                  className="inline-flex min-h-9 items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover sm:text-sm"
                  href={activity.video_url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <PlayCircle aria-hidden="true" size={15} />
                  Tonton video kegiatan
                </a>
              ) : null}
            </div>
          </div>
        ) : null}
      </article>

      <RelatedProductsSection products={relatedProducts} />
    </main>
  )
}
