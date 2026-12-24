function parseHttpSiteUrl(rawUrl: string, label: string) {
  const siteUrl = new URL(rawUrl)

  if (!["http:", "https:"].includes(siteUrl.protocol)) {
    throw new Error(`${label} must use HTTP or HTTPS.`)
  }

  if (siteUrl.username || siteUrl.password) {
    throw new Error(`${label} must not include credentials.`)
  }

  return new URL(siteUrl.origin)
}

export function resolveConfiguredSiteUrl(): URL | null {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configuredUrl) {
    return parseHttpSiteUrl(configuredUrl, "NEXT_PUBLIC_SITE_URL")
  }

  const vercelUrl = (
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
  )?.trim()

  if (vercelUrl) {
    const normalizedVercelUrl = /^https?:\/\//i.test(vercelUrl)
      ? vercelUrl
      : `https://${vercelUrl}`
    return parseHttpSiteUrl(normalizedVercelUrl, "VERCEL_URL")
  }

  return null
}

export function getSiteUrl() {
  const configuredSiteUrl = resolveConfiguredSiteUrl()
  if (configuredSiteUrl) {
    return configuredSiteUrl
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("NEXT_PUBLIC_SITE_URL must be configured in production.")
  }

  return new URL("http://localhost:3000")
}
