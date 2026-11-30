import Link from "next/link"
import { Globe, Users } from "lucide-react"

import type { CompanyProfile } from "@/lib/company"

const footerLinkClass =
  "text-sm leading-relaxed break-words text-footer-muted transition-colors hover:text-footer-foreground"

const socialLinkLabels: Record<string, string> = {
  website: "Website",
  instagram: "Instagram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  tiktok: "TikTok",
  komunitas: "Komunitas",
}

function SocialPlatformIcon({ platform }: { platform: string }) {
  switch (platform.toLowerCase()) {
    case "tiktok":
      return (
        <svg
          aria-hidden="true"
          className="size-4"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.73a8.18 8.18 0 0 0 4.78 1.54V6.82a4.85 4.85 0 0 1-1.01-.13Z" />
        </svg>
      )
    case "youtube":
      return (
        <svg
          aria-hidden="true"
          className="size-4.5"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M23.498 6.186a3.02 3.02 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.02 3.02 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.02 3.02 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.02 3.02 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
        </svg>
      )
    case "facebook":
      return (
        <svg
          aria-hidden="true"
          className="size-4"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24h-1.918c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0Z" />
        </svg>
      )
    case "instagram":
      return (
        <svg
          aria-hidden="true"
          className="size-4"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069ZM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
        </svg>
      )
    case "linkedin":
      return (
        <svg
          aria-hidden="true"
          className="size-4"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065Zm1.782 13.019H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
        </svg>
      )
    case "komunitas":
      return <Users aria-hidden="true" className="size-4" />
    default:
      return <Globe aria-hidden="true" className="size-4" />
  }
}

export function PublicFooter({
  companyName,
  profile,
  homeHref = "/",
}: {
  companyName: string
  profile?: Partial<CompanyProfile>
  homeHref?: string
}) {
  const socialLinks = Object.entries(profile?.social_links ?? {})

  return (
    <footer className="relative isolate mt-auto overflow-hidden bg-footer-bg pt-10 pb-6 text-footer-foreground sm:pt-12 lg:pt-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
      >
        <span className="text-[24vw] leading-none font-bold tracking-[-0.09em] text-footer-watermark sm:text-[clamp(6rem,18vw,16rem)]">
          CTHI
        </span>
      </div>
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[1.2fr_0.8fr] md:items-start md:gap-12">
          <div className="max-w-md">
            <Link
              className="inline-block text-xl font-semibold tracking-wider sm:text-2xl"
              href={homeHref}
            >
              {companyName}
            </Link>
            <p className="mt-2.5 text-sm leading-relaxed text-footer-muted sm:text-[0.95rem]">
              Clinic Tanaman Hortikultura Indonesia. Menuju pertanian ramah
              lingkungan dan petani yang sejahtera.
            </p>
            {socialLinks.length ? (
              <div className="mt-4 flex flex-wrap gap-2.5">
                {socialLinks.map(([label, url]) => {
                  const displayLabel =
                    socialLinkLabels[label.toLowerCase()] ?? label
                  return (
                    <a
                      aria-label={displayLabel}
                      className="grid size-10 place-items-center rounded-full border border-footer-pill-border text-footer-foreground transition-colors hover:border-footer-foreground/50 hover:bg-footer-foreground/10"
                      href={url}
                      key={label}
                      rel="noreferrer"
                      target="_blank"
                      title={displayLabel}
                    >
                      <SocialPlatformIcon platform={label} />
                    </a>
                  )
                })}
              </div>
            ) : null}
          </div>
          <div className="flex flex-col items-start gap-2.5 md:justify-self-end">
            <h3 className="mb-1 text-sm font-semibold">Hubungi</h3>
            {profile?.address ? (
              <p className={footerLinkClass}>{profile.address}</p>
            ) : null}
            {profile?.phone ? (
              <a
                className={footerLinkClass}
                href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`}
              >
                {profile.phone}
              </a>
            ) : null}
            {profile?.email ? (
              <a className={footerLinkClass} href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
            ) : null}
            {profile?.whatsapp ? (
              <a
                className={footerLinkClass}
                href={`https://wa.me/${profile.whatsapp.replace(/\D/g, "")}`}
                rel="noreferrer"
                target="_blank"
              >
                WhatsApp
              </a>
            ) : null}
            {!profile?.address &&
            !profile?.phone &&
            !profile?.email &&
            !profile?.whatsapp ? (
              <Link className={footerLinkClass} href="/kontak">
                Hubungi Kami
              </Link>
            ) : null}
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-footer-border pt-5 text-xs text-footer-muted sm:mt-12 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {new Date().getFullYear()} {companyName}
          </span>
          <span>Menuju Pertanian Ramah Lingkungan</span>
        </div>
      </div>
    </footer>
  )
}
