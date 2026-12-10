import { Geist_Mono, Inter, Noto_Sans, Outfit } from "next/font/google"
import type { Metadata } from "next"

import "./globals.css"
import { MotionProvider } from "@/components/motion-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { getSiteUrl } from "@/lib/site"
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: "CompCTHI",
  description: "Profil resmi CompCTHI, artikel, dan dokumentasi kegiatan.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "CompCTHI",
  },
  twitter: {
    card: "summary_large_image",
  },
}

const notoSansHeading = Noto_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
})

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        inter.variable,
        notoSansHeading.variable,
        outfit.variable
      )}
    >
      <body className="min-h-svh overflow-x-clip bg-bg text-text">
        <ThemeProvider>
          <MotionProvider>
            <TooltipProvider>{children}</TooltipProvider>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
