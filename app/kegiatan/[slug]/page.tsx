import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"

import { ActivityGalleryLightbox } from "@/components/activity-gallery-lightbox"
import { PublicHeader } from "@/components/public-header"
import { getPublicActivityBySlug } from "@/lib/activities"
import { getCompanyProfile } from "@/lib/company"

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
  const name = profile.name || "CompCTHI"

  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-background font-outfit">
      <PublicHeader companyName={name} logoUrl={profile.logo_url} />
      <main className="mx-auto w-full min-w-0 max-w-5xl flex-1 space-y-10 px-6 py-12 md:py-16">
        <Link
          className="text-sm text-muted-foreground hover:text-foreground"
          href="/kegiatan"
        >
          ← Kembali ke kegiatan
        </Link>
        <article className="space-y-8 [&_img]:max-w-full">
          <header className="max-w-3xl space-y-4 max-[560px]:gap-[14px]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
              <time dateTime={activity.event_date}>
                {new Date(`${activity.event_date}T00:00:00`).toLocaleDateString(
                  "id-ID",
                  { day: "numeric", month: "long", year: "numeric" }
                )}
              </time>
              {activity.location ? <span>{activity.location}</span> : null}
            </div>
            <h1 className="font-heading text-[clamp(2.15rem,5vw,3.75rem)] leading-[1.08] font-semibold tracking-[-0.045em] max-[560px]:text-[clamp(2rem,9vw,2.8rem)] max-[560px]:[overflow-wrap:anywhere]">
              {activity.title}
            </h1>
          </header>

          {activity.cover_url ? (
            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-muted">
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

          {activity.description ? (
            <p className="max-w-3xl leading-8 whitespace-pre-line text-muted-foreground">
              {activity.description}
            </p>
          ) : null}

          {activity.video_url ? (
            <p>
              <a
                className="inline-flex h-10 items-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
                href={activity.video_url}
                rel="noopener noreferrer"
                target="_blank"
              >
                Tonton video kegiatan
              </a>
            </p>
          ) : null}
        </article>

        {activity.photos.length ? (
          <section className="space-y-5">
            <div className="space-y-2">
              <h2 className="font-heading text-2xl font-semibold">
                Galeri foto
              </h2>
              <p className="text-sm text-muted-foreground">
                Pilih foto untuk melihat ukuran penuh.
              </p>
            </div>
            <ActivityGalleryLightbox
              photos={activity.photos}
              title={activity.title}
            />
          </section>
        ) : null}
      </main>
      <footer className="mt-auto border-t border-[#e3e8e2] px-4 py-6 text-center text-[0.86rem] text-[#5d6b62] dark:border-border dark:text-muted-foreground">
        © {new Date().getFullYear()} {name}
      </footer>
    </div>
  )
}
