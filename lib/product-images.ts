export const MAX_PRODUCT_IMAGES = 10

function isHttpUrl(value: string) {
  try {
    const parsed = new URL(value)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

export function parseProductImages(value: string | null | undefined): string[] {
  if (!value) return []
  const trimmed = value.trim()
  if (!trimmed) return []

  if (trimmed.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(trimmed)
      if (Array.isArray(parsed)) {
        const urls = parsed
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim())
          .filter((item) => item.length > 0 && isHttpUrl(item))
        return [...new Set(urls)].slice(0, MAX_PRODUCT_IMAGES)
      }
    } catch {
      return []
    }
  }

  return isHttpUrl(trimmed) ? [trimmed] : []
}

export function getPrimaryProductImage(
  value: string | null | undefined
): string | null {
  return parseProductImages(value)[0] ?? null
}

export function serializeProductImages(urls: string[]): string | null {
  const cleaned = [
    ...new Set(urls.map((url) => url.trim()).filter(isHttpUrl)),
  ].slice(0, MAX_PRODUCT_IMAGES)

  if (cleaned.length === 0) return null
  if (cleaned.length === 1) return cleaned[0]!
  return JSON.stringify(cleaned)
}
