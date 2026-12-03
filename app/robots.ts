import type { MetadataRoute } from "next"

import { getSiteUrl } from "@/lib/site"

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl()

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/staffcthi", "/staffcthi/"],
    },
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
  }
}
