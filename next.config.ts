import type { NextConfig } from "next"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseImagePattern = supabaseUrl
  ? (() => {
      const url = new URL(supabaseUrl)
      return {
        protocol: url.protocol.slice(0, -1) as "http" | "https",
        hostname: url.hostname,
        pathname: "/storage/v1/object/public/media/**",
      }
    })()
  : null

const allowedDevOrigins = (process.env.ALLOWED_DEV_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)

const nextConfig: NextConfig = {
  ...(allowedDevOrigins.length ? { allowedDevOrigins } : {}),
  images: {
    remotePatterns: supabaseImagePattern ? [supabaseImagePattern] : [],
  },
  experimental: {
    agentUpgrade: "security",
    serverActions: {
      bodySizeLimit: "12mb",
    },
  },
}

export default nextConfig
