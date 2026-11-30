export const MAX_PRODUCT_TESTIMONIALS = 10

export type ProductTestimonial = {
  id: string
  image_url: string | null
  video_url: string | null
  sort_order: number
}

export function getYouTubeVideoId(value: string) {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return null
  }

  if (url.protocol !== "https:" || url.username || url.password || url.port) {
    return null
  }

  let videoId: string | null = null
  if (url.hostname === "youtu.be") {
    const segments = url.pathname.split("/").filter(Boolean)
    videoId = segments.length === 1 ? (segments[0] ?? null) : null
  } else if (
    ["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)
  ) {
    if (url.pathname === "/watch") {
      videoId = url.searchParams.get("v")
    } else {
      videoId =
        url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1] ?? null
    }
  }

  return videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId) ? videoId : null
}
