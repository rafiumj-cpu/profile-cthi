import Image from "next/image"
import Link from "next/link"
import type { Metadata } from "next"
import {
  ArrowRight,
  Leaf,
  Sprout,
  Stethoscope,
} from "lucide-react"

import { JsonLd } from "@/components/json-ld"
import { HomepageHeader } from "@/components/homepage-header"
import { PublicActivityCard } from "@/components/public-activity-card"
import { PublicArticleCard } from "@/components/public-article-card"
import { PublicProductCard } from "@/components/public-product-card"
import { getPublicActivities } from "@/lib/activities"
import { getPublicArticles } from "@/lib/articles"
import { getCompanyProfile } from "@/lib/company"
import { getPublicProducts } from "@/lib/products"
import { getSiteUrl } from "@/lib/site"

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getCompanyProfile()
  const name = profile.name || "CompCTHI"
  const description =
    profile.tagline ||
    profile.about?.replace(/\s+/g, " ").slice(0, 160) ||
    `Profil resmi ${name}, katalog produk, artikel, dan dokumentasi kegiatan.`

  return {
    title: name,
    description,
    alternates: { canonical: "/" },
    openGraph: {
      title: name,
      description,
      url: "/",
      ...(profile.logo_url ? { images: [profile.logo_url] } : {}),
    },
  }
}

export default async function HomePage() {
  const [profile, articleResult, activities, productResult] = await Promise.all([
    getCompanyProfile(),
    getPublicArticles({ page: 1, pageSize: 3 }),
    getPublicActivities(undefined, { page: 1, pageSize: 3 }),
    getPublicProducts({ page: 1, pageSize: 3 }),
  ])

  const name = profile.name || "CompCTHI"
  const siteUrl = getSiteUrl()

  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": new URL("/#organization", siteUrl).toString(),
    name,
    url: siteUrl.toString(),
    ...(profile.tagline || profile.about
      ? { description: profile.tagline || profile.about }
      : {}),
    ...(profile.logo_url ? { logo: profile.logo_url } : {}),
    ...(profile.email ? { email: profile.email } : {}),
    ...(profile.phone ? { telephone: profile.phone } : {}),
    ...(profile.address
      ? {
        address: {
          "@type": "PostalAddress",
          streetAddress: profile.address,
        },
      }
      : {}),
    ...(Object.values(profile.social_links).length
      ? { sameAs: Object.values(profile.social_links) }
      : {}),
  }

  const approach = [
    {
      icon: Stethoscope,
      title: "Dengar & diagnosa",
      description:
        "Mulai dari memahami kondisi lahan, tanaman, dan kendala yang dihadapi.",
      toneClass: "bg-[#dff4dc] dark:bg-[#17301a]",
    },
    {
      icon: Sprout,
      title: "Tindak secara alami",
      description:
        "Berikan pendampingan praktik budidaya yang ramah lingkungan dan bertahap.",
      toneClass: "bg-[#e8e6d2] dark:bg-[#1d2118]",
    },
    {
      icon: Leaf,
      title: "Tumbuhkan hasil",
      description:
        "Dukung kesehatan tanah serta penyaluran hasil ke pasar yang tepat.",
      toneClass: "bg-[#dcf0fb] dark:bg-[#14222b]",
    },
  ]
  const socialLinks = Object.entries(profile.social_links)

  const containerClass = "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8"
  const sectionPaddingClass = "py-14 sm:py-20 lg:py-24"
  const sectionHeaderClass =
    "mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end md:gap-6"
  const eyebrowClass =
    "text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase"
  const sectionTitleClass =
    "text-3xl leading-[1.1] font-semibold tracking-tight sm:text-4xl lg:text-5xl"
  const textLinkClass =
    "inline-flex shrink-0 items-center gap-2 border-b border-[#e3e8e2] pb-1 text-sm font-semibold transition-all hover:gap-3 hover:text-[#0a5a1a] dark:border-[#222c25]"
  const emptyBoxClass =
    "rounded-2xl border border-dashed border-[#e3e8e2] px-5 py-8 text-center text-[#5d6b62] dark:border-[#222c25] dark:text-[#9aa89f]"
  const contentGridClass =
    "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 [&>article]:overflow-hidden [&>article]:rounded-[20px] [&>article]:border [&>article]:border-[#e3e8e2] [&>article]:bg-white [&>article]:transition [&>article:hover]:-translate-y-1 [&>article:hover]:shadow-lg dark:[&>article]:border-[#222c25] dark:[&>article]:bg-[#141b16] [&>article>div:last-child]:p-5 [&>article_h2]:text-lg [&>article_h2]:leading-snug [&>article_p]:text-[#5d6b62] dark:[&>article_p]:text-[#9aa89f]"
  const footerLinkClass =
    "text-sm leading-relaxed break-words text-[#aeb8b0] transition-colors hover:text-white"

  return (
    <div className="overflow-x-clip bg-white font-outfit text-base leading-relaxed text-[#14201a] antialiased dark:bg-[#0c110e] dark:text-[#e9f0ea]">
      <JsonLd data={organization} />
      <div className="p-2.5 pt-[max(10px,env(safe-area-inset-top,0px))] sm:p-4">
        <header
          id="beranda"
          className="relative isolate flex min-h-[calc(100svh-1.25rem)] flex-col overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0f3d2e] via-[#1a5c45] to-[#2d7a5a] pt-2 pb-6 text-white shadow-2xl sm:min-h-[calc(100svh-2rem)] sm:rounded-[30px] sm:pb-7"
        >
          <div className="mx-auto flex w-full flex-1 flex-col px-5 sm:px-8 lg:px-12">
            {/* Navigation */}
            <HomepageHeader companyName={name} logoUrl={profile.logo_url} />

            {/* Hero content */}
            <div className="grid flex-1 grid-cols-1 items-stretch gap-6 pt-3 pb-1 lg:grid-cols-[1.08fr_1fr] lg:gap-10 lg:pt-5">
              {/* Left: Copy */}
              <div className="flex flex-col items-start justify-center gap-4 lg:gap-5">
                <p className="text-xs font-semibold tracking-[0.17em] text-[#98cf93] uppercase">
                  Clinic Tanaman Hortikultura Indonesia
                </p>

                <h1 className="max-w-2xl text-4xl leading-[1.08] font-bold tracking-tight sm:text-5xl xl:text-6xl">
                  {profile.tagline || "Bersama CTHI, Petani Sejahtera"}
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
                  CTHI mendampingi petani melalui konsultasi, diagnosa, praktik
                  budidaya berkelanjutan, dan penyaluran hasil.
                </p>

                <Link
                  href="#tentang"
                  className="inline-flex min-h-11 items-center gap-2.5 rounded-full bg-[#dff4dc] px-6 py-2.5 text-sm font-semibold text-[#06260c] transition hover:-translate-y-0.5 hover:bg-[#c9ecc5]"
                >
                  Kenali Kami <ArrowRight aria-hidden="true" size={18} />
                </Link>

                {/* Mini cards */}
                <div className="mt-auto grid w-full grid-cols-1 gap-3.5 pt-2 sm:grid-cols-2">
                  <article className="flex min-h-[152px] flex-col gap-1.5 rounded-2xl bg-[#e8e6d2] p-4 text-[#14201a] sm:p-5 dark:bg-[#1d2118] dark:text-[#e9f0ea]">
                    <span className="w-fit rounded-full bg-white/65 px-2.5 py-0.5 text-xs dark:bg-white/10">
                      Komunitas
                    </span>
                    <strong className="text-xl leading-snug font-semibold tracking-tight sm:text-2xl">
                      Petani Maju &amp; Cerdas
                    </strong>
                    <span className="text-sm leading-snug">
                      Belajar dan tumbuh bersama.
                    </span>
                    <span className="mt-auto flex items-center gap-2 pt-2 text-xs">
                      <span className="flex pl-2" aria-hidden="true">
                        <i className="-ml-2 size-5 rounded-full border-2 border-[#e8e6d2] bg-[#2f8a3d] dark:border-[#1d2118]" />
                        <i className="-ml-2 size-5 rounded-full border-2 border-[#e8e6d2] bg-[#e0a634] dark:border-[#1d2118]" />
                        <i className="-ml-2 size-5 rounded-full border-2 border-[#e8e6d2] bg-[#4b8bb0] dark:border-[#1d2118]" />
                        <i className="-ml-2 size-5 rounded-full border-2 border-[#e8e6d2] bg-[#a35b3a] dark:border-[#1d2118]" />
                      </span>
                      Gabung jaringan petani
                    </span>
                  </article>

                  <article className="flex min-h-[152px] flex-col gap-1.5 rounded-2xl bg-[#dcf0fb] p-4 text-[#14201a] sm:p-5 dark:bg-[#14222b] dark:text-[#e9f0ea]">
                    <span className="w-fit rounded-full bg-white/65 px-2.5 py-0.5 text-xs dark:bg-white/10">
                      Ekosistem Sehat
                    </span>
                    <strong className="text-xl leading-snug font-semibold tracking-tight sm:text-2xl">
                      Menjaga alam Indonesia
                    </strong>
                    <span className="text-sm leading-snug">
                      Budidaya ramah lingkungan untuk tanah dan tanaman.
                    </span>
                    <span className="mt-auto pt-2 text-xs">
                      Tumbuh selaras dengan alam
                    </span>
                  </article>
                </div>
              </div>

              {/* Right: Visual */}
              <div
                aria-label="Ilustrasi pertanian dan tanaman CTHI"
                role="img"
                className="relative min-h-[340px] overflow-hidden rounded-3xl bg-gradient-to-b from-[#a8d8a3] to-[#8cc788] sm:min-h-[400px] lg:h-full lg:min-h-0"
              >
                {/* Sun */}
                <div className="absolute top-[10%] right-[12%] size-16 rounded-full bg-white/55" />

                {/* Hills */}
                <div className="absolute inset-x-[-14%] bottom-[8%] h-[46%] -rotate-6 rounded-[50%_50%_0_0] bg-[#5fae62] opacity-70" />
                <div className="absolute inset-x-[-14%] bottom-0 h-[36%] rotate-3 rounded-[50%_50%_0_0] bg-[#2f8a3d]" />

                {/* Field lines */}
                <div className="absolute right-[-8%] bottom-[-16%] left-[3%] z-[1] h-[42%] -rotate-6 bg-[repeating-linear-gradient(133deg,transparent_0_35px,rgb(191_229_184/76%)_36px_39px,transparent_40px_68px)] opacity-80" />

                {/* Logo seal */}
                <div className="absolute top-1/2 left-1/2 z-[2] grid aspect-square w-[46%] max-w-[240px] -translate-x-1/2 -translate-y-1/2 place-items-center overflow-hidden rounded-full border-[6px] border-white bg-white text-4xl font-bold tracking-tight text-[#04430f] shadow-xl sm:w-[48%] sm:max-w-[260px]">
                  {profile.logo_url ? (
                    <Image
                      alt=""
                      fill
                      priority
                      sizes="(max-width: 760px) 70vw, 260px"
                      src={profile.logo_url}
                      className="rounded-full object-cover"
                    />
                  ) : (
                    <span>CTHI</span>
                  )}
                </div>

                {/* Floating top */}
                <div className="absolute top-4 left-4 z-[3] max-w-[78%] rounded-2xl bg-[#dff4dc] px-4 py-3.5 text-[#06260c] shadow-lg sm:top-5 sm:left-5 sm:max-w-xs">
                  <span className="block text-sm">Pertanian Ramah Lingkungan</span>
                  <strong className="mt-0.5 block text-xl leading-snug sm:text-2xl">
                    Tanah &amp; Tanaman Sehat
                  </strong>
                </div>

                {/* Floating bottom */}
                <div className="absolute right-4 bottom-4 z-[3] flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-2xl bg-[#dff4dc] px-4 py-3 text-[#06260c] shadow-lg sm:right-5 sm:bottom-5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white">
                    <Sprout aria-hidden="true" size={24} />
                  </span>
                  <span>
                    <strong className="block text-base leading-snug">
                      Clinic Tanaman
                    </strong>
                    <small className="mt-0.5 block text-sm">#Petani Sejahtera</small>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>
      </div>

      <main>
        <section
          className={`${containerClass} ${sectionPaddingClass}`}
          id="tentang"
        >
          <div className="grid grid-cols-1 items-center gap-8 md:gap-12 lg:grid-cols-[1fr_0.95fr] lg:gap-20">
            <div className="relative grid min-h-[320px] place-items-center overflow-hidden rounded-[28px] bg-[radial-gradient(ellipse_at_70%_22%,rgb(255_255_255/68%),transparent_25%),linear-gradient(145deg,#dff4dc,#a8d8a3_62%,#75b978)] before:absolute before:h-[74%] before:w-[65%] before:-rotate-[35deg] before:rounded-full before:border before:border-[#04430f]/18 before:content-[''] after:absolute after:h-[74%] after:w-[65%] after:rotate-[35deg] after:rounded-full after:border after:border-[#04430f]/18 after:content-[''] sm:min-h-[420px] lg:min-h-[500px]">
              <div className="absolute top-[5%] left-[8%] aspect-[0.68] w-[38%] max-w-[220px] rotate-[15deg] rounded-[100%_0_100%_0] border border-[#04430f]/16 bg-[#04430f]/9" />
              <div className="absolute right-[7%] bottom-[7%] aspect-[0.68] w-[38%] max-w-[220px] rotate-[190deg] rounded-[100%_0_100%_0] border border-[#04430f]/16 bg-[#04430f]/9" />
              <div className="z-[1] flex aspect-square w-40 flex-col items-center justify-center gap-3 rounded-full border border-[#04430f]/24 bg-white/84 text-[#04430f] shadow-xl sm:w-52">
                <Sprout aria-hidden="true" size={40} />
                <span className="text-xs tracking-[0.08em] uppercase">
                  Growing with nature
                </span>
              </div>
              <div className="absolute inset-x-5 bottom-5 z-[1] flex flex-col gap-0.5 rounded-2xl bg-[#04430f]/88 px-4 py-3.5 text-white">
                <span className="text-xs opacity-80">Fokus kami</span>
                <strong className="text-base font-medium sm:text-xl">
                  Alam terjaga, petani berdaya.
                </strong>
              </div>
            </div>
            <div className="flex flex-col items-start gap-4 sm:gap-5">
              <p className={eyebrowClass}>Tentang {name}</p>
              <h2 className={sectionTitleClass}>
                Merawat tanaman,
                <br />
                menumbuhkan harapan.
              </h2>
              <p className="text-base leading-relaxed whitespace-pre-line text-[#5d6b62] sm:text-lg dark:text-[#9aa89f]">
                {profile.about ||
                  "Kami memadukan ilmu budidaya ramah lingkungan dengan pendampingan langsung. Tujuannya sederhana: memperbaiki kesehatan tanah dan tanaman, menjaga ekosistem Indonesia, dan menciptakan petani yang maju dan sejahtera."}
              </p>
              <Link
                className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-[#111] px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#262626]"
                href="/tentang"
              >
                Tentang Kami <ArrowRight aria-hidden="true" size={18} />
              </Link>
              <div className="mt-1 flex flex-wrap gap-2.5">
                {["Tanah sehat", "Budidaya berkelanjutan", "Petani sejahtera"].map(
                  (item) => (
                    <span
                      className="inline-flex items-center gap-2 rounded-full border border-[#e3e8e2] px-3 py-2 text-xs text-[#5d6b62] dark:border-[#222c25] dark:text-[#9aa89f]"
                      key={item}
                    >
                      <Leaf
                        aria-hidden="true"
                        className="text-[#0a5a1a]"
                        size={16}
                      />
                      {item}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="services-heading"
          className={`${containerClass} pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pb-24`}
          id="layanan"
        >
          <div className={sectionHeaderClass}>
            <div className="flex flex-col gap-2.5">
              <p className={eyebrowClass}>Pendampingan CTHI</p>
              <h2 className={sectionTitleClass} id="services-heading">
                Dari kendala menuju hasil
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#5d6b62] sm:text-base dark:text-[#9aa89f]">
              Pendampingan singkat dan terarah untuk mendukung kesehatan
              tanaman, tanah, serta kesejahteraan petani.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {approach.map(({ icon: Icon, ...service }, index) => (
              <article
                className={`relative flex min-h-[210px] flex-col items-start rounded-[22px] border border-transparent p-6 text-[#14201a] transition hover:-translate-y-1 hover:shadow-lg sm:min-h-[240px] lg:min-h-[260px] lg:p-7 dark:text-[#e9f0ea] ${service.toneClass}`}
                key={service.title}
              >
                <span className="mb-auto grid size-12 place-items-center rounded-[15px] bg-white/65 text-[#04430f] dark:bg-white/10 dark:text-[#e9f0ea]">
                  <Icon aria-hidden="true" size={25} />
                </span>
                <span className="mt-6 mb-2 text-[0.7rem] font-semibold tracking-[0.12em] text-[#48604d] dark:text-[#b7c4ba]">
                  0{index + 1} / 03
                </span>
                <h3 className="max-w-[220px] text-xl leading-snug font-semibold tracking-tight sm:text-2xl">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#46564a] dark:text-[#b7c4ba]">
                  {service.description}
                </p>
                <ArrowRight
                  aria-hidden="true"
                  className="absolute top-5 right-5 text-[#355a3b] dark:text-[#c4dec2]"
                  size={20}
                />
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="products-heading"
          className={`bg-[#f6f8f5] dark:bg-[#111813] ${sectionPaddingClass}`}
          id="produk"
        >
          <div className={containerClass}>
            <div className={sectionHeaderClass}>
              <div className="flex flex-col gap-2.5">
                <p className={eyebrowClass}>Pilihan CTHI</p>
                <h2 className={sectionTitleClass} id="products-heading">
                  Produk untuk pertanian
                </h2>
              </div>
              <Link className={textLinkClass} href="/produk">
                Semua Produk <ArrowRight aria-hidden="true" size={17} />
              </Link>
            </div>
            {productResult.data.length ? (
              <div className={contentGridClass}>
                {productResult.data.map((product) => (
                  <PublicProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <p className={emptyBoxClass}>
                Produk pilihan CTHI akan tampil di sini.
              </p>
            )}
          </div>
        </section>

        <section
          aria-labelledby="activities-heading"
          className={`bg-[#f6f8f5] dark:bg-[#111813] ${sectionPaddingClass}`}
          id="kegiatan"
        >
          <div className={containerClass}>
            <div className={sectionHeaderClass}>
              <div className="flex flex-col gap-2.5">
                <p className={eyebrowClass}>Galeri &amp; Dokumentasi</p>
                <h2 className={sectionTitleClass} id="activities-heading">
                  Kegiatan terbaru
                </h2>
              </div>
              <Link className={textLinkClass} href="/kegiatan">
                Semua Kegiatan <ArrowRight aria-hidden="true" size={17} />
              </Link>
            </div>
            {activities.length ? (
              <div className={contentGridClass}>
                {activities.map((activity) => (
                  <PublicActivityCard activity={activity} key={activity.id} />
                ))}
              </div>
            ) : (
              <p className={emptyBoxClass}>
                Dokumentasi kegiatan terbaru akan tampil di sini.
              </p>
            )}
          </div>
        </section>

        <section
          aria-labelledby="articles-heading"
          className={`${containerClass} ${sectionPaddingClass}`}
          id="artikel"
        >
          <div className={sectionHeaderClass}>
            <div className="flex flex-col gap-2.5">
              <p className={eyebrowClass}>Wawasan &amp; Edukasi</p>
              <h2 className={sectionTitleClass} id="articles-heading">
                Belajar bersama CTHI
              </h2>
            </div>
            <Link className={textLinkClass} href="/artikel">
              Semua Artikel <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </div>
          {articleResult.articles.length ? (
            <div className={contentGridClass}>
              {articleResult.articles.map((article) => (
                <PublicArticleCard article={article} key={article.id} />
              ))}
            </div>
          ) : (
            <p className={emptyBoxClass}>
              Artikel terbaru akan tampil di sini.
            </p>
          )}
        </section>

        <section className={`${containerClass} pb-12 sm:pb-16`} id="kontak">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[radial-gradient(ellipse_at_100%_0%,rgb(152_207_147/30%),transparent_50%),#04430f] p-7 text-white sm:p-10 md:flex-row md:items-center lg:p-14">
            <div className="flex max-w-2xl flex-col gap-3">
              <p className="text-xs font-semibold tracking-[0.17em] text-[#98cf93] uppercase">
                Mari bertumbuh bersama
              </p>
              <h2 className="text-2xl leading-tight font-semibold tracking-tight sm:text-3xl lg:text-5xl">
                Punya pertanyaan atau ingin bekerja sama dengan CTHI?
              </h2>
            </div>
            <Link
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2.5 rounded-full bg-[#dff4dc] px-6 py-3 text-sm font-semibold text-[#06260c] transition hover:-translate-y-0.5 hover:bg-[#c9ecc5]"
              href="/kontak"
            >
              Hubungi Kami <ArrowRight aria-hidden="true" size={18} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="relative isolate overflow-hidden bg-[#101412] pt-12 pb-6 text-[#e9f0ea] sm:pt-16 lg:pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
        >
          <span className="text-[28vw] leading-none font-bold tracking-[-0.09em] text-white/[0.045] sm:text-[clamp(8rem,24vw,22rem)]">
            CTHI
          </span>
        </div>
        <div className={`relative z-10 ${containerClass}`}>
          <div className="grid grid-cols-1 gap-9 md:grid-cols-[1fr_0.9fr] md:gap-12">
            <div className="max-w-md">
              <Link
                className="inline-block text-2xl font-semibold tracking-wider"
                href="#beranda"
              >
                {name}
              </Link>
              <p className="mt-3 leading-relaxed text-[#aeb8b0]">
                Clinic Tanaman Hortikultura Indonesia. Menuju pertanian
                ramah lingkungan dan petani yang sejahtera.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {socialLinks.map(([label, url]) => (
                  <a
                    className="rounded-full border border-[#37413a] px-3 py-1.5 text-xs text-[#e9f0ea] transition-colors hover:text-white"
                    href={url}
                    key={label}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {label}
                  </a>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6 sm:gap-7">
              <div className="flex flex-col items-start gap-2.5">
                <h3 className="mb-1 text-sm font-semibold">Jelajahi</h3>
                <Link className={footerLinkClass} href="/tentang">
                  Tentang Kami
                </Link>
                <Link className={footerLinkClass} href="/produk">
                  Produk
                </Link>
                <Link className={footerLinkClass} href="/kegiatan">
                  Kegiatan
                </Link>
                <Link className={footerLinkClass} href="/artikel">
                  Artikel
                </Link>
              </div>
              <div className="flex flex-col items-start gap-2.5">
                <h3 className="mb-1 text-sm font-semibold">Hubungi</h3>
                {profile.address ? (
                  <p className={footerLinkClass}>{profile.address}</p>
                ) : null}
                {profile.phone ? (
                  <a
                    className={footerLinkClass}
                    href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`}
                  >
                    {profile.phone}
                  </a>
                ) : null}
                {profile.email ? (
                  <a
                    className={footerLinkClass}
                    href={`mailto:${profile.email}`}
                  >
                    {profile.email}
                  </a>
                ) : null}
                {profile.whatsapp ? (
                  <a
                    className={footerLinkClass}
                    href={`https://wa.me/${profile.whatsapp.replace(/\D/g, "")}`}
                    rel="noreferrer"
                    target="_blank"
                  >
                    WhatsApp
                  </a>
                ) : null}
              </div>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-2 border-t border-[#2a332d] pt-5 text-xs text-[#aeb8b0] sm:mt-12 sm:flex-row sm:items-center sm:justify-between">
            <span>
              © {new Date().getFullYear()} Staff Trainee Marketing Rafi
            </span>
            <span>Menuju Pertanian Ramah Lingkungan</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
