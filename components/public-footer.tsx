import Link from "next/link"

import type { CompanyProfile } from "@/lib/company"

const footerLinkClass =
  "text-sm leading-relaxed break-words text-[#aeb8b0] transition-colors hover:text-white"

const socialLinkLabels: Record<string, string> = {
  website: "website",
  instagram: "instagram",
  facebook: "facebook",
  linkedin: "linkedin",
  youtube: "youtube",
  tiktok: "tiktok",
  komunitas: "komunitas",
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
    <footer className="relative isolate mt-auto overflow-hidden bg-[#101412] pt-12 pb-6 text-[#e9f0ea] sm:pt-16 lg:pt-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
      >
        <span className="text-[28vw] leading-none font-bold tracking-[-0.09em] text-white/[0.045] sm:text-[clamp(8rem,24vw,22rem)]">
          CTHI
        </span>
      </div>
      <div className="relative z-10 mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-16">
        <div className="grid grid-cols-1 gap-9 md:grid-cols-[1fr_0.9fr] md:gap-12">
          <div className="max-w-md">
            <Link
              className="inline-block text-2xl font-semibold tracking-wider"
              href={homeHref}
            >
              {companyName}
            </Link>
            <p className="mt-3 leading-relaxed text-[#aeb8b0]">
              Clinic Tanaman Hortikultura Indonesia. Menuju pertanian ramah
              lingkungan dan petani yang sejahtera.
            </p>
            {socialLinks.length ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {socialLinks.map(([label, url]) => (
                  <a
                    className="rounded-full border border-[#37413a] px-3 py-1.5 text-xs text-[#e9f0ea] transition-colors hover:border-white/40 hover:text-white"
                    href={url}
                    key={label}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {socialLinkLabels[label] ?? label}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
          <div className="grid grid-cols-2 gap-6 sm:gap-7">
            <div className="flex flex-col items-start gap-2.5">
              <h3 className="mb-1 text-sm font-semibold">Jelajahi</h3>
              <Link className={footerLinkClass} href="/tentang">
                Tentang Kami
              </Link>
              <Link className={footerLinkClass} href="/produk">
                Produk
              </Link>
              <Link className={footerLinkClass} href="/kegiatan">
                Kegiatan
              </Link>
              <Link className={footerLinkClass} href="/artikel">
                Artikel
              </Link>
              <Link className={footerLinkClass} href="/kontak">
                Kontak
              </Link>
            </div>
            <div className="flex flex-col items-start gap-2.5">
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
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-[#2a332d] pt-5 text-xs text-[#aeb8b0] sm:mt-12 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {new Date().getFullYear()} {companyName}
          </span>
          <span>Menuju Pertanian Ramah Lingkungan</span>
        </div>
      </div>
    </footer>
  )
}
