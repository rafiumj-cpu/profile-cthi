import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { JsonLd } from "@/components/json-ld"
import { getPublicActivities } from "@/lib/activities"
import { getPublicArticles } from "@/lib/articles"
import { getCompanyProfile } from "@/lib/company"
import { getPublicOnionPriceBoard } from "@/lib/onion-prices"
import { getPublicProducts } from "@/lib/products"
import { getSiteUrl } from "@/lib/site"

import { AboutHighlight } from "./_components/about-highlight"
import { HeroSection } from "./_components/hero-section"
import { HomeFooter } from "./_components/home-footer"
import { HomepageHeader } from "./_components/homepage-header"
import { ServicesSection } from "./_components/services-section"
import { ArticleCard } from "./(public)/artikel/_components/article-card"
import { ActivityCard } from "./(public)/kegiatan/_components/activity-card"
import { ProductCard } from "./(public)/produk/_components/product-card"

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

const containerClass = "mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-16"
const sectionPaddingClass = "scroll-mt-24 py-14 sm:py-20 lg:py-24"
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
const contentGridClass = "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"

export default async function HomePage() {
  const [profile, articleResult, activities, productResult, onionPriceBoard] =
    await Promise.all([
      getCompanyProfile(),
      getPublicArticles({ page: 1, pageSize: 3 }),
      getPublicActivities(undefined, { page: 1, pageSize: 3 }),
      getPublicProducts({ page: 1, pageSize: 3 }),
      getPublicOnionPriceBoard(),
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

  return (
    <div className="overflow-x-clip bg-white font-outfit text-base leading-relaxed text-[#14201a] antialiased dark:bg-[#0c110e] dark:text-[#e9f0ea]">
      <JsonLd data={organization} />

      <HomepageHeader companyName={name} logoUrl={profile.logo_url} />

      <HeroSection
        logoUrl={profile.logo_url}
        onionPriceBoard={onionPriceBoard}
        tagline={profile.tagline}
      />

      <main>
        <AboutHighlight
          about={profile.about}
          companyName={name}
          gallery={profile.about_gallery}
        />

        <ServicesSection />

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
                  <ProductCard key={product.id} product={product} />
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
                  <ActivityCard activity={activity} key={activity.id} />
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
                <ArticleCard article={article} key={article.id} />
              ))}
            </div>
          ) : (
            <p className={emptyBoxClass}>
              Artikel terbaru akan tampil di sini.
            </p>
          )}
        </section>
      </main>

      <HomeFooter companyName={name} profile={profile} />
    </div>
  )
}
