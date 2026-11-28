import Link from "next/link"
import type { Metadata } from "next"

import { PublicActivityCard } from "@/components/public-activity-card"
import { PublicHeader } from "@/components/public-header"
import { getPublicActivities, getPublicActivityYears } from "@/lib/activities"
import { getCompanyProfile } from "@/lib/company"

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
    <div className="flex min-h-svh flex-col overflow-x-clip bg-background font-outfit">
      <PublicHeader companyName={name} logoUrl={profile.logo_url} />
      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 space-y-8 px-6 py-12 md:py-16">
        <header className="space-y-3 rounded-[24px] border border-[#e3e8e2] bg-[radial-gradient(ellipse_at_100%_0%,rgb(152_207_147/18%),transparent_46%),#f6f8f5] p-[clamp(32px,5vw,64px)] dark:border-border dark:bg-[radial-gradient(ellipse_at_100%_0%,rgb(152_207_147/12%),transparent_46%),#111813] max-[760px]:rounded-[19px] max-[760px]:px-[22px] max-[760px]:py-[28px]">
          <p className="text-sm font-medium tracking-[0.18em] text-primary uppercase">
            Galeri &amp; Dokumentasi
          </p>
          <h1 className="font-heading text-[clamp(2.15rem,5vw,3.75rem)] leading-[1.08] font-semibold tracking-[-0.045em] max-[560px]:text-[clamp(2rem,9vw,2.8rem)] max-[560px]:[overflow-wrap:anywhere]">
            Kegiatan
          </h1>
          <p className="max-w-[680px] leading-[1.75] text-muted-foreground">
            Lihat rangkaian kegiatan dan momen {name}.
          </p>
        </header>

        <form
          className="flex flex-wrap items-center gap-3 rounded-[18px] border border-[#e3e8e2] bg-card p-4 shadow-[0_10px_28px_rgb(20_32_26/4%)] dark:border-border max-[760px]:[&>*]:w-full max-[560px]:p-3 [&_select]:max-w-full [&_select]:min-w-0"
          method="get"
        >
          <label className="text-sm font-medium" htmlFor="year">
            Filter tahun
          </label>
          <select
            className="h-10 min-w-40 rounded-md border bg-background px-3 text-sm"
            defaultValue={year ?? ""}
            id="year"
            name="tahun"
          >
            <option value="">Semua tahun</option>
            {years.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <button
            className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            type="submit"
          >
            Terapkan
          </button>
          {year ? (
            <Link
              className="inline-flex h-10 items-center rounded-md border px-4 text-sm hover:bg-muted"
              href="/kegiatan"
            >
              Reset
            </Link>
          ) : null}
        </form>

        {activities.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-[560px]:grid-cols-1 [&>article]:min-w-0">
            {activities.map((activity) => (
              <PublicActivityCard activity={activity} key={activity.id} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed py-16 text-center">
            <h2 className="font-heading text-lg font-semibold">
              Belum ada kegiatan
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Dokumentasi kegiatan yang dipublikasikan akan tampil di sini.
            </p>
          </div>
        )}
      </main>
      <footer className="mt-auto border-t border-[#e3e8e2] px-4 py-6 text-center text-[0.86rem] text-[#5d6b62] dark:border-border dark:text-muted-foreground">
        © {new Date().getFullYear()} {name}
      </footer>
    </div>
  )
}
