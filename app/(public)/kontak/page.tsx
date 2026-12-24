import Image from "next/image"
import type { Metadata } from "next"
import {
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Sprout,
} from "lucide-react"

import { JsonLd } from "@/components/json-ld"
import { MotionFadeIn } from "@/components/motion"
import { PublicPageHero } from "@/components/public-page-hero"
import { getCompanyProfile } from "@/lib/company"
import { buildOrganizationJsonLd } from "@/lib/seo"
import { getSiteUrl } from "@/lib/site"
import { formatTitleCase } from "@/lib/title-case"

import { ContactForm } from "./_components/contact-form"

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getCompanyProfile()
  const name = profile.name || "CompCTHI"
  const description = `Hubungi ${name} melalui formulir kontak atau informasi kontak kami.`

  return {
    title: `Kontak ${name}`,
    description,
    alternates: { canonical: "/kontak" },
    openGraph: {
      title: `Kontak ${name}`,
      description,
      url: "/kontak",
      ...(profile.logo_url ? { images: [profile.logo_url] } : {}),
    },
  }
}

function normalizePhoneDigits(phone: string | null | undefined) {
  if (!phone) return null
  let number = phone.replace(/\D/g, "")
  if (number.startsWith("0")) number = `62${number.slice(1)}`
  else if (number.startsWith("8")) number = `62${number}`
  if (number.length < 8 || number.length > 15) return null
  return number
}

function getWhatsAppUrl(phone: string | null | undefined, message?: string) {
  const number = normalizePhoneDigits(phone)
  if (!number) return null
  const baseUrl = `https://wa.me/${number}`
  if (!message) return baseUrl
  return `${baseUrl}?text=${encodeURIComponent(message)}`
}

const FOUNDER_WA_MESSAGE =
  "Halo bapak syahuri saya ingin konsultasi tentang lahan saya"

export default async function ContactPage() {
  const profile = await getCompanyProfile()
  const siteUrl = getSiteUrl()
  const organizationJsonLd = buildOrganizationJsonLd({ profile, siteUrl })
  const companyPhoneRaw = profile.whatsapp?.trim() || null
  const whatsappUrl = getWhatsAppUrl(companyPhoneRaw)
  const founderPhoneRaw = profile.founder_whatsapp?.trim() || null
  const founderWhatsappUrl = getWhatsAppUrl(founderPhoneRaw, FOUNDER_WA_MESSAGE)
  const founderDisplayName = profile.founder_name
    ? formatTitleCase(profile.founder_name)
    : "Founder & Formulator CTHI"
  const founderPosition =
    profile.founder_position?.trim() || "Founder & Formulator CTHI"
  const socialLinks = Object.entries(profile.social_links)
  const hasContactDetails = Boolean(
    profile.email ||
      profile.phone ||
      companyPhoneRaw ||
      profile.address ||
      socialLinks.length
  )

  return (
    <main className="w-full min-w-0 flex-1">
      <JsonLd data={organizationJsonLd} />
      <PublicPageHero
        aside={
          whatsappUrl ? (
            <a
              className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-hero-cta-bg px-6 py-3 text-sm font-semibold text-hero-cta-foreground shadow-elevated transition hover:-translate-y-0.5 hover:bg-hero-cta-hover"
              href={whatsappUrl}
              rel="noreferrer"
              target="_blank"
            >
              <MessageCircle aria-hidden="true" size={18} />
              Chat via WhatsApp
              <ArrowUpRight aria-hidden="true" size={16} />
            </a>
          ) : null
        }
        backHref="/#kontak"
        badges={[
          "Konsultasi budidaya",
          "Pendampingan lapangan",
          "Kemitraan & produk",
        ]}
        description="Kirim pertanyaan, ajukan konsultasi kesehatan tanaman, atau diskusikan kerja sama bersama tim kami. Setiap pesan akan langsung ditinjau oleh staff CTHI."
        eyebrow="Hubungi Kami"
        title="Mari terhubung bersama CTHI"
      />

      <section className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-start lg:gap-10 lg:px-8 lg:py-12">
        <MotionFadeIn className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-surface sm:rounded-[28px] sm:p-6 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-5.5rem)] lg:self-start lg:overflow-y-auto lg:p-7">
          <div className="mb-4 space-y-1 sm:mb-5 sm:space-y-1.5">
            <p className="text-[11px] font-semibold tracking-[0.17em] text-primary uppercase sm:text-xs">
              Formulir Pesan
            </p>
            <h2 className="text-xl font-semibold tracking-tight text-text sm:text-2xl">
              Kirim pesan langsung
            </h2>
            <p className="text-xs leading-relaxed text-text-muted sm:text-sm">
              Lengkapi data di bawah ini dan ceritakan kebutuhan atau kendala
              Anda.
            </p>
          </div>
          <ContactForm />
        </MotionFadeIn>

        <aside>
          <MotionFadeIn className="flex flex-col gap-5" delay={0.08}>
          {founderWhatsappUrl && founderPhoneRaw ? (
            <div className="cta-banner-bg relative overflow-hidden rounded-[24px] border border-hero-border p-6 text-hero-foreground shadow-hero sm:p-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 size-36 rounded-full bg-hero-glow blur-2xl"
              />
              <div className="relative z-10 flex flex-col items-start gap-4">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-hero-border bg-hero-panel px-3 py-1 text-[11px] font-semibold tracking-[0.08em] text-hero-eyebrow uppercase">
                  <Sparkles aria-hidden="true" size={13} />
                  Jalur Langsung · Prioritas
                </span>

                <div className="flex items-center gap-3.5">
                  {profile.founder_photo_url ? (
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-full border-2 border-hero-eyebrow/70 bg-brand-badge-bg shadow-elevated">
                      <Image
                        alt={`Foto ${founderDisplayName}`}
                        className="object-cover object-top"
                        fill
                        sizes="56px"
                        src={profile.founder_photo_url}
                      />
                    </div>
                  ) : (
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-hero-panel text-hero-eyebrow">
                      <MessageCircle aria-hidden="true" size={22} />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-hero-foreground">
                      {founderDisplayName}
                    </p>
                    <p className="truncate text-xs text-hero-foreground/80">
                      {founderPosition}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xl leading-snug font-semibold tracking-tight">
                    Lahan bermasalah? Tanya langsung ke Formulator &amp; Founder
                    CTHI!
                  </h3>
                  <p className="text-sm leading-relaxed text-hero-foreground/85">
                    Dapatkan arahan tepat soal dosis, diagnosa serangan hama,
                    hingga strategi panen lebih optimal — langsung dari
                    sumbernya.
                  </p>
                </div>

                <div className="w-full rounded-xl border border-hero-border bg-hero-panel px-4 py-2.5">
                  <span className="block text-[11px] font-medium tracking-[0.08em] text-hero-eyebrow uppercase">
                    WhatsApp Langsung Founder
                  </span>
                  <span className="mt-0.5 block text-base font-bold tracking-wide text-hero-foreground tabular-nums">
                    {founderPhoneRaw}
                  </span>
                </div>

                <a
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-hero-cta-bg px-5 py-2.5 text-sm font-semibold text-hero-cta-foreground shadow-elevated transition hover:-translate-y-0.5 hover:bg-hero-cta-hover"
                  href={founderWhatsappUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  <MessageCircle aria-hidden="true" size={16} />
                  Konsultasi via WhatsApp
                  <ArrowUpRight aria-hidden="true" size={16} />
                </a>
              </div>
            </div>
          ) : null}

          <div className="rounded-[24px] border border-border bg-surface-subtle p-6 sm:p-7">
            <p className="text-xs font-semibold tracking-[0.17em] text-primary uppercase">
              Saluran Resmi
            </p>
            <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-text sm:text-2xl">
              Informasi kontak
            </h2>

            {hasContactDetails ? (
              <div className="mt-6 space-y-4">
                {profile.email ? (
                  <div className="flex items-start gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                      <Mail aria-hidden="true" size={18} />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-medium text-text-muted">
                        Email
                      </span>
                      <a
                        className="text-sm font-medium break-all text-text transition-colors hover:text-primary"
                        href={`mailto:${profile.email}`}
                      >
                        {profile.email}
                      </a>
                    </div>
                  </div>
                ) : null}

                {profile.phone ? (
                  <div className="flex items-start gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                      <Phone aria-hidden="true" size={18} />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-medium text-text-muted">
                        Telepon
                      </span>
                      <a
                        className="text-sm font-medium text-text transition-colors hover:text-primary"
                        href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`}
                      >
                        {profile.phone}
                      </a>
                    </div>
                  </div>
                ) : null}

                {companyPhoneRaw && whatsappUrl ? (
                  <div className="flex items-start gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                      <MessageCircle aria-hidden="true" size={18} />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-medium text-text-muted">
                        WhatsApp Perusahaan
                      </span>
                      <a
                        className="text-sm font-medium text-text tabular-nums transition-colors hover:text-primary"
                        href={whatsappUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        {companyPhoneRaw}
                      </a>
                    </div>
                  </div>
                ) : null}

                {profile.address ? (
                  <div className="flex items-start gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                      <MapPin aria-hidden="true" size={18} />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-medium text-text-muted">
                        Alamat
                      </span>
                      <p className="text-sm leading-relaxed text-text">
                        {profile.address}
                      </p>
                    </div>
                  </div>
                ) : null}

                {socialLinks.length ? (
                  <div className="border-t border-border pt-4">
                    <span className="mb-2.5 block text-xs font-medium text-text-muted">
                      Media Sosial
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {socialLinks.map(([label, url]) => (
                        <a
                          className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium capitalize text-text transition hover:border-primary/40 hover:text-primary"
                          href={url}
                          key={label}
                          rel="noreferrer"
                          target="_blank"
                        >
                          {label}
                          <ArrowUpRight aria-hidden="true" size={12} />
                        </a>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <p className="mt-4 rounded-2xl border border-dashed border-border p-5 text-sm text-text-muted">
                Informasi kontak belum tersedia.
              </p>
            )}
          </div>

          {whatsappUrl && companyPhoneRaw ? (
            <div className="flex flex-col items-start gap-4 rounded-[24px] bg-tone-green p-6 text-tone-foreground sm:p-7">
              <span className="grid size-11 place-items-center rounded-2xl bg-tone-icon-bg text-primary">
                <MessageCircle aria-hidden="true" size={22} />
              </span>
              <div className="space-y-1.5">
                <span className="inline-flex rounded-full bg-tone-icon-bg px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                  WhatsApp Perusahaan
                </span>
                <h3 className="text-xl font-semibold tracking-tight">
                  Butuh info produk &amp; pemesanan?
                </h3>
                <p className="text-sm leading-relaxed text-tone-muted">
                  Hubungi admin tim CTHI di{" "}
                  <strong className="font-semibold text-tone-foreground tabular-nums">
                    {companyPhoneRaw}
                  </strong>{" "}
                  untuk informasi stok, pengiriman, atau kerja sama umum.
                </p>
              </div>
              <a
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-primary-hover"
                href={whatsappUrl}
                rel="noreferrer"
                target="_blank"
              >
                Chat Admin CTHI <ArrowUpRight aria-hidden="true" size={16} />
              </a>
            </div>
          ) : null}

          <div className="flex flex-col gap-4 rounded-[24px] bg-tone-sand p-6 text-tone-foreground sm:p-7">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-tone-icon-bg px-3 py-1 text-xs font-medium">
                Pendampingan CTHI
              </span>
              <Sprout aria-hidden="true" className="text-primary" size={20} />
            </div>
            <h3 className="text-xl font-semibold tracking-tight">
              Bagaimana kami dapat membantu?
            </h3>
            <ul className="space-y-2.5 text-sm leading-relaxed text-tone-muted">
              {[
                "Konsultasi dan diagnosa kendala kesehatan tanah & tanaman",
                "Program pendampingan budidaya ramah lingkungan",
                "Informasi katalog produk, pemesanan, dan kemitraan",
              ].map((item) => (
                <li className="flex items-start gap-2.5" key={item}>
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-primary"
                    size={16}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          </MotionFadeIn>
        </aside>
      </section>
    </main>
  )
}
