import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, BookOpen, Camera } from "lucide-react"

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
import {
  buildArticleJsonLd,
  buildHomeMetaDescription,
  buildItemListJsonLd,
  buildOrganizationJsonLd,
  buildProductJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/seo"
import { getSiteUrl } from "@/lib/site"

import { AboutHighlight } from "./_components/about-highlight"
import { DailyOnionPriceSlider } from "./_components/daily-onion-price-slider"
import {
  FeaturedShowcase,
  type ShowcaseItem,
} from "./_components/featured-showcase"
import { FloatingContactButton } from "./_components/floating-contact-button"
import { HeroSection } from "./_components/hero-section"
import { HomeFooter } from "./_components/home-footer"
import { HomepageHeader } from "./_components/homepage-header"
import { ServicesSection } from "./_components/services-section"
import { ProductCard } from "./(public)/produk/_components/product-card"

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getCompanyProfile()
  const name = profile.name || "CompCTHI"
  const description = buildHomeMetaDescription(profile)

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
      pageSize: 4,
      prioritizePinned: true,
    }),
    getPublicProducts({ page: 1, pageSize: 4, prioritizePinned: true }),
    getPublicOnionPriceBoard(),
  ])

  // Featured layout: 1 large item + up to 3 compact items, followed by a CTA card.
  const activityItems: ShowcaseItem[] = activitiesRaw
    .slice(0, 4)
    .map((activity) => ({
      id: activity.id,
      href: `/kegiatan/${activity.slug}`,
      title: activity.title,
      imageUrl: activity.cover_url,
      imageAlt: activity.title,
      dateTime: activity.event_date,
      metaLabel: activity.location,
      metaType: "location",
      excerpt: activity.description?.replace(/\s+/g, " ").trim() || null,
      isPinned: activity.is_pinned,
    }))
  const articleItems: ShowcaseItem[] = articleResult.articles
    .slice(0, 4)
    .map((article) => ({
      id: article.id,
      href: `/artikel/${article.slug}`,
      title: article.title,
      imageUrl: article.cover_url,
      imageAlt: "",
      dateTime: article.published_at,
      metaLabel: article.categories?.name ?? null,
      metaType: "category",
      excerpt: article.excerpt,
      isPinned: article.is_pinned,
    }))
  const hasMoreProductsOnDesktop = productResult.total > 4
  const hasMoreProductsOnMobile = productResult.total > 2

  const name = profile.name || "CompCTHI"
  const siteUrl = getSiteUrl()

  const organizationJsonLd = buildOrganizationJsonLd({ profile, siteUrl })
  const websiteJsonLd = buildWebSiteJsonLd({ profile, siteUrl })
  const productsJsonLd = productResult.data.length
    ? buildItemListJsonLd({
        name: `Produk Pilihan ${name}`,
        url: new URL("/produk", siteUrl).toString(),
        items: productResult.data.map((product) =>
          buildProductJsonLd({
            product,
            companyName: name,
            siteUrl,
            includeContext: false,
          })
        ),
      })
    : null
  const articlesJsonLd = articleResult.articles.length
    ? buildItemListJsonLd({
        name: `Artikel Terbaru ${name}`,
        url: new URL("/artikel", siteUrl).toString(),
        items: articleResult.articles.slice(0, 4).map((article) =>
          buildArticleJsonLd({
            article,
            companyName: name,
            logoUrl: profile.logo_url,
            siteUrl,
            includeContext: false,
          })
        ),
      })
    : null

  return (
    <div className="overflow-x-clip bg-bg font-outfit text-base leading-relaxed text-text antialiased">
      <JsonLd data={organizationJsonLd} />
      <JsonLd data={websiteJsonLd} />
      {productsJsonLd ? <JsonLd data={productsJsonLd} /> : null}
      {articlesJsonLd ? <JsonLd data={articlesJsonLd} /> : null}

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
            </MotionFadeIn>
            {productResult.data.length ? (
              <>
                <MotionStagger className={compactFourGridClass}>
                  {productResult.data.map((product, index) => (
                    <MotionStaggerItem
                      className={index >= 2 ? "hidden lg:block" : undefined}
                      key={product.id}
                    >
                      <ProductCard compact headingLevel="h3" product={product} />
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
            </MotionFadeIn>
            {activityItems.length ? (
              <MotionFadeIn>
                <FeaturedShowcase
                  cta={{
                    href: "/kegiatan",
                    label: "Lihat Semua Kegiatan",
                  }}
                  fallbackIcon={Camera}
                  fallbackLabel="Dokumentasi kegiatan"
                  featuredCtaLabel="Lihat dokumentasi"
                  items={activityItems}
                />
              </MotionFadeIn>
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
          </MotionFadeIn>
          {articleItems.length ? (
            <MotionFadeIn>
              <FeaturedShowcase
                cta={{
                  href: "/artikel",
                  label: "Lihat Semua Artikel",
                }}
                fallbackIcon={BookOpen}
                fallbackLabel="Wawasan CTHI"
                featuredCtaLabel="Baca artikel"
                items={articleItems}
              />
            </MotionFadeIn>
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
