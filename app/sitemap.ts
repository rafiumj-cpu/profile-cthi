import type { MetadataRoute } from "next"

import { getPublicActivitySitemapEntries } from "@/lib/activities"
import { getPublicArticleSitemapEntries } from "@/lib/articles"
import { getCompanyProfile } from "@/lib/company"
import { getPublicProductSitemapEntries } from "@/lib/products"
import { getSiteUrl } from "@/lib/site"

export const revalidate = 3600

const pageSize = 1000

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl()
  const [
    profile,
    firstArticlePage,
    firstActivityPage,
    firstProductPage,
  ] = await Promise.all([
    getCompanyProfile(),
    getPublicArticleSitemapEntries(1, pageSize),
    getPublicActivitySitemapEntries(1, pageSize),
    getPublicProductSitemapEntries(1, pageSize),
  ])
  const articles = [...firstArticlePage.data]
  const activities = [...firstActivityPage.data]
  const products = [...firstProductPage.data]

  for (
    let page = 2;
    (page - 1) * pageSize < firstArticlePage.total;
    page += 1
  ) {
    const result = await getPublicArticleSitemapEntries(page, pageSize)
    articles.push(...result.data)
  }

  for (
    let page = 2;
    (page - 1) * pageSize < firstActivityPage.total;
    page += 1
  ) {
    const result = await getPublicActivitySitemapEntries(page, pageSize)
    activities.push(...result.data)
  }

  for (
    let page = 2;
    (page - 1) * pageSize < firstProductPage.total;
    page += 1
  ) {
    const result = await getPublicProductSitemapEntries(page, pageSize)
    products.push(...result.data)
  }

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: siteUrl.toString(),
      lastModified: profile.updated_at,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: new URL("/tentang", siteUrl).toString(),
      lastModified: profile.updated_at,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: new URL("/kontak", siteUrl).toString(),
      lastModified: profile.updated_at,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: new URL("/artikel", siteUrl).toString(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: new URL("/produk", siteUrl).toString(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: new URL("/kegiatan", siteUrl).toString(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ]

  return [
    ...staticPages,
    ...articles.map((article) => ({
      url: new URL(
        `/artikel/${encodeURIComponent(article.slug)}`,
        siteUrl
      ).toString(),
      lastModified: article.published_at ?? article.created_at,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...activities.map((activity) => ({
      url: new URL(
        `/kegiatan/${encodeURIComponent(activity.slug)}`,
        siteUrl
      ).toString(),
      lastModified: activity.event_date,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...products.map((product) => ({
      url: new URL(
        `/produk/${encodeURIComponent(product.slug)}`,
        siteUrl
      ).toString(),
      lastModified: product.updated_at,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ]
}
