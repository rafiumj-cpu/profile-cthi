import Link from "next/link"

import { SocialLinks } from "@/components/social-links"
import type { CompanyProfile } from "@/lib/company"

const footerLinkClass =
  "text-sm leading-relaxed break-words text-footer-muted transition-colors hover:text-footer-foreground"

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
    <footer className="relative isolate mt-auto overflow-hidden bg-footer-bg pt-10 pb-20 text-footer-foreground sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-8">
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
              <SocialLinks
                links={socialLinks.map(([label, url]) => ({ label, url }))}
              />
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
        <div className="mt-10 flex flex-col gap-2 border-t border-footer-border pt-5 text-xs text-footer-muted sm:mt-12 sm:flex-row sm:items-center sm:justify-between lg:pr-40">
          <span>
            © {new Date().getFullYear()} staffmarketingCTHI
          </span>
          <span>Menuju Pertanian Ramah Lingkungan</span>
        </div>
      </div>
    </footer>
  )
}
