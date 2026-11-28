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

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.18.84"],
  images: {
    remotePatterns: supabaseImagePattern ? [supabaseImagePattern] : [],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb",
    },
  },
}

export default nextConfig
