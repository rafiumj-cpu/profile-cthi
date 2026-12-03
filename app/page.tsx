import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { JsonLd } from "@/components/json-ld"
import {
  MotionFadeIn,
  MotionStagger,
  MotionStaggerItem,
} from "@/components/motion"
import { getPublicActivities } from "@/lib/activities"
import { getPublicArticles } from "@/lib/articles"
import { getCompanyProfile } from "@/lib/company"
import { getPublicOnionPriceBoard } from "@/lib/onion-prices"
import { getPublicProducts } from "@/lib/products"
import { getSiteUrl } from "@/lib/site"

import { AboutHighlight } from "./_components/about-highlight"
import { DailyOnionPriceSlider } from "./_components/daily-onion-price-slider"
import { FloatingContactButton } from "./_components/floating-contact-button"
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

const containerClass = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8"
const sectionPaddingClass = "scroll-mt-20 py-10 sm:py-14 lg:py-16"
const sectionHeaderClass =
  "mb-6 flex flex-col items-start justify-between gap-3 sm:mb-8 md:flex-row md:items-end md:gap-6"
const eyebrowClass =
  "text-xs font-semibold tracking-[0.16em] text-primary uppercase"
const sectionTitleClass =
  "text-2xl leading-tight font-semibold tracking-tight sm:text-3xl lg:text-[2.125rem]"
const textLinkClass =
  "inline-flex shrink-0 items-center gap-2 border-b border-border pb-1 text-sm font-semibold text-text transition-all hover:gap-3 hover:text-primary"
const emptyBoxClass =
  "rounded-2xl border border-dashed border-border px-5 py-8 text-center text-sm text-text-muted"
const compactFourGridClass =
  "grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4"

export default async function HomePage() {
  const [
    profile,
    articleResult,
    activitiesRaw,
    productResult,
    onionPriceBoard,
  ] = await Promise.all([
    getCompanyProfile(),
    getPublicArticles({ page: 1, pageSize: 4, prioritizePinned: true }),
    getPublicActivities(undefined, {
      page: 1,
      pageSize: 5,
      prioritizePinned: true,
    }),
    getPublicProducts({ page: 1, pageSize: 4, prioritizePinned: true }),
    getPublicOnionPriceBoard(),
  ])

  const activities = activitiesRaw.slice(0, 4)
  const hasMoreActivities = activitiesRaw.length > 4
  const hasMoreArticles = articleResult.total > 4
  const hasMoreProductsOnDesktop = productResult.total > 4
  const hasMoreProductsOnMobile = productResult.total > 2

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
    <div className="overflow-x-clip bg-bg font-outfit text-base leading-relaxed text-text antialiased">
      <JsonLd data={organization} />

      <HomepageHeader companyName={name} logoUrl={profile.logo_url} />

      <HeroSection logoUrl={profile.logo_url} tagline={profile.tagline} />

      <main>
        <DailyOnionPriceSlider board={onionPriceBoard} />

        <AboutHighlight
          about={profile.about}
          companyName={name}
          gallery={profile.about_gallery}
        />

        <ServicesSection />

        <section
          aria-labelledby="products-heading"
          className={sectionPaddingClass}
          id="produk"
        >
          <div className={containerClass}>
            <MotionFadeIn className={sectionHeaderClass}>
              <div className="flex flex-col gap-2">
                <p className={eyebrowClass}>Pilihan CTHI</p>
                <h2 className={sectionTitleClass} id="products-heading">
                  Produk untuk pertanian
                </h2>
              </div>
              <Link className={textLinkClass} href="/produk">
                Semua Produk <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </MotionFadeIn>
            {productResult.data.length ? (
              <>
                <MotionStagger className={compactFourGridClass}>
                  {productResult.data.map((product, index) => (
                    <MotionStaggerItem
                      className={index >= 2 ? "hidden lg:block" : undefined}
                      key={product.id}
                    >
                      <ProductCard compact product={product} />
                    </MotionStaggerItem>
                  ))}
                </MotionStagger>
                {hasMoreProductsOnMobile ? (
                  <div
                    className={`mt-6 flex-col items-start justify-between gap-3 rounded-2xl border border-border bg-surface-subtle p-4 sm:flex-row sm:items-center sm:px-6 ${
                      hasMoreProductsOnDesktop ? "flex" : "flex lg:hidden"
                    }`}
                  >
                    <p className="text-sm text-text-muted">
                      Tersedia{" "}
                      <strong className="font-semibold text-text">
                        {productResult.total}
                      </strong>{" "}
                      produk pilihan. Jelajahi seluruh katalog di halaman
                      Produk.
                    </p>
                    <Link
                      className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover sm:text-sm"
                      href="/produk"
                    >
                      Buka Halaman Produk
                      <ArrowRight aria-hidden="true" size={15} />
                    </Link>
                  </div>
                ) : null}
              </>
            ) : (
              <p className={emptyBoxClass}>
                Produk pilihan CTHI akan tampil di sini.
              </p>
            )}
          </div>
        </section>

        <section
          aria-labelledby="activities-heading"
          className={`bg-surface-subtle ${sectionPaddingClass}`}
          id="kegiatan"
        >
          <div className={containerClass}>
            <MotionFadeIn className={sectionHeaderClass}>
              <div className="flex flex-col gap-2">
                <p className={eyebrowClass}>Galeri &amp; Dokumentasi</p>
                <h2 className={sectionTitleClass} id="activities-heading">
                  Kegiatan terbaru
                </h2>
              </div>
              <Link className={textLinkClass} href="/kegiatan">
                Semua Kegiatan <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </MotionFadeIn>
            {activities.length ? (
              <>
                <MotionStagger className={compactFourGridClass}>
                  {activities.map((activity) => (
                    <MotionStaggerItem key={activity.id}>
                      <ActivityCard activity={activity} compact />
                    </MotionStaggerItem>
                  ))}
                </MotionStagger>
                {hasMoreActivities ? (
                  <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:px-6">
                    <p className="text-sm text-text-muted">
                      Masih ada dokumentasi kegiatan lainnya. Lihat seluruh
                      dokumentasi di halaman Kegiatan.
                    </p>
                    <Link
                      className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover sm:text-sm"
                      href="/kegiatan"
                    >
                      Buka Halaman Kegiatan
                      <ArrowRight aria-hidden="true" size={15} />
                    </Link>
                  </div>
                ) : null}
              </>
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
          <MotionFadeIn className={sectionHeaderClass}>
            <div className="flex flex-col gap-2">
              <p className={eyebrowClass}>Wawasan &amp; Edukasi</p>
              <h2 className={sectionTitleClass} id="articles-heading">
                Belajar bersama CTHI
              </h2>
            </div>
            <Link className={textLinkClass} href="/artikel">
              Semua Artikel <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </MotionFadeIn>
          {articleResult.articles.length ? (
            <>
              <MotionStagger className={compactFourGridClass}>
                {articleResult.articles.map((article) => (
                  <MotionStaggerItem key={article.id}>
                    <ArticleCard article={article} compact />
                  </MotionStaggerItem>
                ))}
              </MotionStagger>
              {hasMoreArticles ? (
                <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-border bg-surface-subtle p-4 sm:flex-row sm:items-center sm:px-6">
                  <p className="text-sm text-text-muted">
                    Tersedia{" "}
                    <strong className="font-semibold text-text">
                      {articleResult.total}
                    </strong>{" "}
                    artikel edukasi. Baca selengkapnya di halaman Artikel.
                  </p>
                  <Link
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover sm:text-sm"
                    href="/artikel"
                  >
                    Buka Halaman Artikel
                    <ArrowRight aria-hidden="true" size={15} />
                  </Link>
                </div>
              ) : null}
            </>
          ) : (
            <p className={emptyBoxClass}>
              Artikel terbaru akan tampil di sini.
            </p>
          )}
        </section>
      </main>

      <HomeFooter companyName={name} profile={profile} />
      <FloatingContactButton />
    </div>
  )
}
