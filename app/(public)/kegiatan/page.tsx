import Link from "next/link"
import type { Metadata } from "next"
import { Calendar, Camera } from "lucide-react"

import {
  MotionStagger,
  MotionStaggerItem,
} from "@/components/motion"
import { PublicPageHero } from "@/components/public-page-hero"
import { getPublicActivities, getPublicActivityYears } from "@/lib/activities"
import { getCompanyProfile } from "@/lib/company"

import { ActivityCard } from "./_components/activity-card"

export const revalidate = 60

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ tahun?: string | string[] }>
}): Promise<Metadata> {
  const [params, profile] = await Promise.all([
    searchParams,
    getCompanyProfile(),
  ])
  const name = profile.name || "CompCTHI"
  const rawYear = Array.isArray(params.tahun) ? params.tahun[0] : params.tahun
  const hasYearFilter = Boolean((rawYear ?? "").trim())

  return {
    title: `Kegiatan | ${name}`,
    description: `Dokumentasi kegiatan dan acara ${name}.`,
    alternates: { canonical: "/kegiatan" },
    openGraph: {
      title: `Kegiatan | ${name}`,
      description: `Dokumentasi kegiatan dan acara ${name}.`,
      url: "/kegiatan",
      ...(profile.logo_url ? { images: [profile.logo_url] } : {}),
    },
    ...(hasYearFilter ? { robots: { index: false, follow: true } } : {}),
  }
}

export default async function ActivitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ tahun?: string | string[] }>
}) {
  const params = await searchParams
  const rawYear = Array.isArray(params.tahun) ? params.tahun[0] : params.tahun
  const requestedYear = Number.parseInt(rawYear ?? "", 10)
  const [profile, years] = await Promise.all([
    getCompanyProfile(),
    getPublicActivityYears(),
  ])
  const year =
    Number.isInteger(requestedYear) && years.includes(requestedYear)
      ? requestedYear
      : undefined
  const activities = await getPublicActivities(year)
  const name = profile.name || "CompCTHI"

  return (
    <main className="w-full min-w-0 flex-1">
      <PublicPageHero
        aside={
          <div className="inline-flex items-center gap-3 rounded-2xl border border-hero-border bg-hero-foreground/10 px-5 py-3.5 backdrop-blur-md">
            <span className="grid size-10 place-items-center rounded-xl bg-hero-cta-bg text-hero-cta-foreground">
              <Camera aria-hidden="true" size={20} />
            </span>
            <div>
              <strong className="block text-xl leading-none font-bold text-hero-foreground">
                {activities.length}
              </strong>
              <span className="mt-1 block text-xs text-hero-foreground/80">
                {year ? `Kegiatan tahun ${year}` : "Dokumentasi kegiatan"}
              </span>
            </div>
          </div>
        }
        backHref="/#kegiatan"
        description={`Lihat rangkaian dokumentasi kegiatan lapangan, pelatihan, dan momen pendampingan ${name} bersama petani.`}
        eyebrow="Galeri & Dokumentasi"
        title="Kegiatan terbaru"
      />

      <section className="mx-auto w-full max-w-7xl space-y-8 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {years.length > 0 ? (
          <nav
            aria-label="Filter kegiatan berdasarkan tahun"
            className="flex flex-wrap items-center gap-2.5 rounded-[22px] border border-border bg-surface-subtle p-3.5 sm:px-5"
          >
            <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-text-muted uppercase">
              <Calendar aria-hidden="true" size={14} />
              Tahun
            </span>
            <Link
              aria-current={!year ? "page" : undefined}
              className={`inline-flex min-h-9 items-center rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                !year
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "border border-border bg-surface text-text hover:border-primary/40 hover:text-primary"
              }`}
              href="/kegiatan"
            >
              Semua tahun
            </Link>
            {years.map((item) => {
              const active = year === item
              return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-9 items-center rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "border border-border bg-surface text-text hover:border-primary/40 hover:text-primary"
                  }`}
                  href={`/kegiatan?tahun=${item}`}
                  key={item}
                >
                  {item}
                </Link>
              )
            })}
          </nav>
        ) : null}

        {activities.length ? (
          <MotionStagger className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {activities.map((activity) => (
              <MotionStaggerItem key={activity.id}>
                <ActivityCard activity={activity} compact />
              </MotionStaggerItem>
            ))}
          </MotionStagger>
        ) : (
          <div className="flex flex-col items-center rounded-[24px] border border-dashed border-border bg-surface-subtle/60 px-6 py-16 text-center">
            <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
              <Camera aria-hidden="true" size={22} />
            </span>
            <h2 className="text-xl font-semibold tracking-tight text-text">
              Belum ada kegiatan
            </h2>
            <p className="mt-2 max-w-md text-sm text-text-muted">
              Dokumentasi kegiatan yang dipublikasikan akan tampil di halaman
              ini.
            </p>
            {year ? (
              <Link
                className="mt-5 inline-flex min-h-10 items-center rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
                href="/kegiatan"
              >
                Tampilkan semua tahun
              </Link>
            ) : null}
          </div>
        )}
      </section>

    </main>
  )
}
