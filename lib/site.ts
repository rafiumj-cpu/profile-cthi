export function getSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL
  const vercelUrl =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL

  if (!configuredUrl && !vercelUrl && process.env.NODE_ENV === "production") {
    throw new Error("NEXT_PUBLIC_SITE_URL must be configured in production.")
  }

  const siteUrl = new URL(
    configuredUrl ||
      (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000")
  )

  if (!["http:", "https:"].includes(siteUrl.protocol)) {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.")
  }

  return new URL(siteUrl.origin)
}
