import type { PublicArticle } from "@/lib/articles"
import type { CompanyProfile } from "@/lib/company"
import { parseProductImages } from "@/lib/product-images"
import { parseProductVariants } from "@/lib/product-variants"
import type { PublicProduct } from "@/lib/products"

export const DEFAULT_HOME_META_DESCRIPTION =
  "CTHI Probolinggo menyediakan pendampingan budidaya bawang merah, pantauan harga harian, dan produk nutrisi untuk pertanian ramah lingkungan."

export function buildHomeMetaDescription(profile: CompanyProfile): string {
  const normalizedAbout = profile.about?.replace(/\s+/g, " ").trim() ?? ""
  const lowerAbout = normalizedAbout.toLowerCase()
  const hasAllKeywords =
    lowerAbout.includes("bawang merah") &&
    lowerAbout.includes("probolinggo") &&
    lowerAbout.includes("pertanian ramah lingkungan")

  if (
    hasAllKeywords &&
    normalizedAbout.length >= 120 &&
    normalizedAbout.length <= 160
  ) {
    return normalizedAbout
  }

  const name = profile.name?.trim() || "CTHI"
  const shortBrand = name.length <= 20 ? name : "CTHI"
  const candidate = `${shortBrand} Probolinggo menyediakan pendampingan budidaya bawang merah, pantauan harga harian, dan produk nutrisi untuk pertanian ramah lingkungan.`

  if (candidate.length >= 120 && candidate.length <= 160) {
    return candidate
  }

  return DEFAULT_HOME_META_DESCRIPTION
}

export function getOrganizationId(siteUrl: URL): string {
  return new URL("/#organization", siteUrl).toString()
}

export function buildOrganizationJsonLd({
  profile,
  siteUrl,
  includeContext = true,
}: {
  profile: CompanyProfile
  siteUrl: URL
  includeContext?: boolean
}): Record<string, unknown> {
  const name = profile.name?.trim() || "CompCTHI"
  const normalizedAbout = profile.about?.replace(/\s+/g, " ").trim() || null
  const description = normalizedAbout || buildHomeMetaDescription(profile)
  const telephone = profile.phone || profile.whatsapp
  const sameAs = Object.values(profile.social_links).filter(Boolean)
  const isProbolinggo = Boolean(
    profile.address?.toLowerCase().includes("probolinggo")
  )

  return {
    ...(includeContext ? { "@context": "https://schema.org" } : {}),
    "@type": "Organization",
    "@id": getOrganizationId(siteUrl),
    name,
    ...(name !== "CTHI" ? { alternateName: "CTHI" } : {}),
    url: siteUrl.toString(),
    description,
    ...(profile.logo_url
      ? {
          logo: {
            "@type": "ImageObject",
            url: profile.logo_url,
          },
          image: profile.logo_url,
        }
      : {}),
    ...(profile.email ? { email: profile.email } : {}),
    ...(telephone ? { telephone } : {}),
    ...(telephone || profile.email
      ? {
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer service",
            areaServed: "ID",
            availableLanguage: ["id"],
            ...(telephone ? { telephone } : {}),
            ...(profile.email ? { email: profile.email } : {}),
          },
        }
      : {}),
    ...(profile.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: profile.address,
            ...(isProbolinggo
              ? {
                  addressLocality: "Probolinggo",
                  addressRegion: "Jawa Timur",
                }
              : {}),
            addressCountry: "ID",
          },
        }
      : {}),
    ...(sameAs.length ? { sameAs } : {}),
  }
}

export function buildWebSiteJsonLd({
  profile,
  siteUrl,
  includeContext = true,
}: {
  profile: CompanyProfile
  siteUrl: URL
  includeContext?: boolean
}): Record<string, unknown> {
  const name = profile.name?.trim() || "CompCTHI"
  return {
    ...(includeContext ? { "@context": "https://schema.org" } : {}),
    "@type": "WebSite",
    "@id": new URL("/#website", siteUrl).toString(),
    name,
    url: siteUrl.toString(),
    inLanguage: "id-ID",
    description: buildHomeMetaDescription(profile),
    publisher: {
      "@id": getOrganizationId(siteUrl),
    },
  }
}

export function buildProductJsonLd({
  product,
  companyName,
  siteUrl,
  includeContext = true,
}: {
  product: PublicProduct
  companyName: string
  siteUrl: URL
  includeContext?: boolean
}): Record<string, unknown> {
  const variants = parseProductVariants(product.variants)
  const images = parseProductImages(product.image_url)
  const productUrl = new URL(
    `/produk/${encodeURIComponent(product.slug)}`,
    siteUrl
  ).toString()
  const orgId = getOrganizationId(siteUrl)
  const availability = product.is_preorder
    ? "https://schema.org/PreOrder"
    : "https://schema.org/InStock"
  const seller = {
    "@type": "Organization",
    "@id": orgId,
    name: companyName,
  }
  const variantPrices = variants.map((variant) => variant.price)

  return {
    ...(includeContext ? { "@context": "https://schema.org" } : {}),
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: product.name,
    sku: product.slug,
    category: "Pertanian & Hortikultura",
    description:
      product.summary ||
      product.description?.replace(/\s+/g, " ").trim().slice(0, 300) ||
      `Informasi dan harga ${product.name} dari ${companyName}.`,
    ...(images.length > 0 ? { image: images } : {}),
    url: productUrl,
    brand: {
      "@type": "Brand",
      name: companyName,
    },
    offers:
      variants.length > 0
        ? {
            "@type": "AggregateOffer",
            priceCurrency: "IDR",
            lowPrice: Math.min(...variantPrices),
            highPrice: Math.max(...variantPrices),
            offerCount: variants.length,
            availability,
            url: productUrl,
            offers: variants.map((variant) => ({
              "@type": "Offer",
              name: variant.label,
              priceCurrency: "IDR",
              price: variant.price,
              availability,
              itemCondition: "https://schema.org/NewCondition",
              url: productUrl,
              seller,
            })),
          }
        : {
            "@type": "Offer",
            priceCurrency: "IDR",
            price: product.price,
            availability,
            itemCondition: "https://schema.org/NewCondition",
            url: productUrl,
            seller,
          },
  }
}

export function buildArticleJsonLd({
  article,
  companyName,
  logoUrl,
  siteUrl,
  includeContext = true,
}: {
  article: PublicArticle
  companyName: string
  logoUrl: string | null
  siteUrl: URL
  includeContext?: boolean
}): Record<string, unknown> {
  const articleUrl = new URL(
    `/artikel/${encodeURIComponent(article.slug)}`,
    siteUrl
  ).toString()
  const orgId = getOrganizationId(siteUrl)
  const keywords = (article.article_tags ?? [])
    .map((item) => item.tags?.name)
    .filter((tagName): tagName is string => Boolean(tagName))

  return {
    ...(includeContext ? { "@context": "https://schema.org" } : {}),
    "@type": "Article",
    "@id": `${articleUrl}#article`,
    headline: article.title,
    description:
      article.meta_description ||
      article.excerpt ||
      `Baca artikel ${article.title} dari ${companyName}.`,
    url: articleUrl,
    inLanguage: "id-ID",
    ...(article.cover_url ? { image: [article.cover_url] } : {}),
    ...(article.published_at || article.created_at
      ? { datePublished: article.published_at || article.created_at }
      : {}),
    dateModified: article.published_at || article.created_at,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    author: {
      "@type": "Organization",
      "@id": orgId,
      name: companyName,
      url: siteUrl.toString(),
    },
    publisher: {
      "@type": "Organization",
      "@id": orgId,
      name: companyName,
      ...(logoUrl
        ? {
            logo: {
              "@type": "ImageObject",
              url: logoUrl,
            },
          }
        : {}),
    },
    ...(article.categories?.name
      ? { articleSection: article.categories.name }
      : {}),
    ...(keywords.length ? { keywords: keywords.join(", ") } : {}),
  }
}

export function buildItemListJsonLd({
  name,
  url,
  items,
}: {
  name: string
  url: string
  items: Array<Record<string, unknown>>
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    url,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item,
    })),
  }
}
