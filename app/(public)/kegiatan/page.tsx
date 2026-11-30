import Link from "next/link"
import type { Metadata } from "next"
import { Calendar, Camera } from "lucide-react"

import { PublicPageHero } from "@/components/public-page-hero"
import { getPublicActivities, getPublicActivityYears } from "@/lib/activities"
import { getCompanyProfile } from "@/lib/company"

import { ActivityCard } from "./_components/activity-card"

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getCompanyProfile()
  const name = profile.name || "CompCTHI"
  return {
    title: `Kegiatan | ${name}`,
    description: `Dokumentasi kegiatan dan acara ${name}.`,
    alternates: { canonical: "/kegiatan" },
    openGraph: {
      title: `Kegiatan | ${name}`,
      description: `Dokumentasi kegiatan dan acara ${name}.`,
      url: "/kegiatan",
    },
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
          <div className="inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-5 py-3.5 backdrop-blur-md">
            <span className="grid size-10 place-items-center rounded-xl bg-[#dff4dc] text-[#06260c]">
              <Camera aria-hidden="true" size={20} />
            </span>
            <div>
              <strong className="block text-xl leading-none font-bold text-white">
                {activities.length}
              </strong>
              <span className="mt-1 block text-xs text-white/80">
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

      <section className="mx-auto w-full max-w-[1600px] space-y-8 px-5 py-12 sm:px-8 sm:py-16 lg:px-16">
        {years.length > 0 ? (
          <nav
            aria-label="Filter kegiatan berdasarkan tahun"
            className="flex flex-wrap items-center gap-2.5 rounded-[22px] border border-[#e3e8e2] bg-[#f6f8f5] p-3.5 sm:px-5 dark:border-[#222c25] dark:bg-[#111813]"
          >
            <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-[#5d6b62] uppercase dark:text-[#9aa89f]">
              <Calendar aria-hidden="true" size={14} />
              Tahun
            </span>
            <Link
              aria-current={!year ? "page" : undefined}
              className={`inline-flex min-h-9 items-center rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                !year
                  ? "bg-[#0f3d2e] text-white shadow-sm dark:bg-[#dff4dc] dark:text-[#06260c]"
                  : "border border-[#e3e8e2] bg-white text-[#14201a] hover:border-[#0a5a1a]/35 hover:text-[#0a5a1a] dark:border-[#222c25] dark:bg-[#141b16] dark:text-[#e9f0ea]"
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
                      ? "bg-[#0f3d2e] text-white shadow-sm dark:bg-[#dff4dc] dark:text-[#06260c]"
                      : "border border-[#e3e8e2] bg-white text-[#14201a] hover:border-[#0a5a1a]/35 hover:text-[#0a5a1a] dark:border-[#222c25] dark:bg-[#141b16] dark:text-[#e9f0ea]"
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
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {activities.map((activity) => (
              <ActivityCard activity={activity} key={activity.id} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-[24px] border border-dashed border-[#e3e8e2] bg-[#f6f8f5]/60 px-6 py-16 text-center dark:border-[#222c25] dark:bg-[#111813]/60">
            <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-[#dff4dc] text-[#04430f] dark:bg-[#17301a] dark:text-[#98cf93]">
              <Camera aria-hidden="true" size={22} />
            </span>
            <h2 className="text-xl font-semibold tracking-tight">
              Belum ada kegiatan
            </h2>
            <p className="mt-2 max-w-md text-sm text-[#5d6b62] dark:text-[#9aa89f]">
              Dokumentasi kegiatan yang dipublikasikan akan tampil di halaman
              ini.
            </p>
            {year ? (
              <Link
                className="mt-5 inline-flex min-h-10 items-center rounded-full bg-[#0f3d2e] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1a5c45] dark:bg-[#dff4dc] dark:text-[#06260c]"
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
