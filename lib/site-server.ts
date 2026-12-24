import "server-only"

import { headers } from "next/headers"

import { resolveConfiguredSiteUrl } from "@/lib/site"

function isLocalHostname(hostname: string) {
  const normalized = hostname.toLowerCase()
  return (
    normalized === "localhost" ||
    normalized === "127.0.0.1" ||
    normalized === "[::1]"
  )
}

function parseRequestOrigin(originHeader: string | null): URL | null {
  const trimmed = originHeader?.trim()
  if (!trimmed) {
    return null
  }

  try {
    const parsed = new URL(trimmed)
    if (
      !["http:", "https:"].includes(parsed.protocol) ||
      parsed.username ||
      parsed.password ||
      parsed.origin !== trimmed
    ) {
      return null
    }

    return new URL(parsed.origin)
  } catch {
    return null
  }
}

function parseRequestHost(
  hostHeader: string | null,
  forwardedProtoHeader: string | null
): URL | null {
  const host = hostHeader?.split(",")[0]?.trim()
  if (!host || !/^[a-z0-9.\-[\]:]+$/i.test(host)) {
    return null
  }

  try {
    const hostProbe = new URL(`http://${host}`)
    const requestedProto = forwardedProtoHeader
      ?.split(",")[0]
      ?.trim()
      ?.toLowerCase()
    const protocol =
      requestedProto === "http" || requestedProto === "https"
        ? requestedProto
        : isLocalHostname(hostProbe.hostname) ||
            process.env.NODE_ENV !== "production"
          ? "http"
          : "https"

    const parsed = new URL(`${protocol}://${host}`)
    if (parsed.username || parsed.password) {
      return null
    }

    return new URL(parsed.origin)
  } catch {
    return null
  }
}

/**
 * Resolves the canonical application origin for server actions and auth links.
 * Prioritizes explicit env configuration before falling back to the incoming request origin.
 */
export async function getRequestSiteUrl(): Promise<URL | null> {
  try {
    const configured = resolveConfiguredSiteUrl()
    if (configured) {
      return configured
    }
  } catch (error) {
    console.error("Configured site URL is invalid", error)
    return null
  }

  try {
    const headerStore = await headers()
    const hostHeader =
      headerStore.get("x-forwarded-host") || headerStore.get("host")
    const hostUrl = parseRequestHost(
      hostHeader,
      headerStore.get("x-forwarded-proto")
    )
    const originUrl = parseRequestOrigin(headerStore.get("origin"))

    if (originUrl && (!hostUrl || originUrl.host === hostUrl.host)) {
      return originUrl
    }

    if (hostUrl) {
      return hostUrl
    }
  } catch (error) {
    console.warn("Unable to read request headers for site URL fallback", error)
  }

  if (process.env.NODE_ENV !== "production") {
    return new URL("http://localhost:3000")
  }

  return null
}
