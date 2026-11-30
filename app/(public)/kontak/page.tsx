import type { Metadata } from "next"
import {
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Sprout,
} from "lucide-react"

import { PublicPageHero } from "@/components/public-page-hero"
import { getCompanyProfile } from "@/lib/company"

import { ContactForm } from "./_components/contact-form"

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getCompanyProfile()
  const name = profile.name || "CompCTHI"

  return {
    title: `Kontak ${name}`,
    description: `Hubungi ${name} melalui formulir kontak atau informasi kontak kami.`,
    alternates: { canonical: "/kontak" },
  }
}

function getWhatsAppUrl(phone: string | null) {
  if (!phone) return null
  let number = phone.replace(/\D/g, "")
  if (number.startsWith("0")) number = `62${number.slice(1)}`
  else if (number.startsWith("8")) number = `62${number}`
  if (number.length < 8) return null
  return `https://wa.me/${number}`
}

export default async function ContactPage() {
  const profile = await getCompanyProfile()
  const whatsappUrl = getWhatsAppUrl(profile.whatsapp)
  const socialLinks = Object.entries(profile.social_links)
  const hasContactDetails = Boolean(
    profile.email ||
      profile.phone ||
      profile.address ||
      whatsappUrl ||
      socialLinks.length
  )

  return (
    <main className="w-full min-w-0 flex-1">
      <PublicPageHero
        aside={
          whatsappUrl ? (
            <a
              className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#dff4dc] px-6 py-3 text-sm font-semibold text-[#06260c] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#c9ecc5]"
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
        description="Kirim pertanyaan, ajukan konsultasi kesehatan tanaman, atau diskusikan kerja sama bersama tim kami. Setiap pesan akan langsung ditinjau oleh staf CTHI."
        eyebrow="Hubungi Kami"
        title="Mari terhubung bersama CTHI"
      />

      <section className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.2fr_0.8fr] lg:items-start lg:gap-10 lg:px-16">
        <div className="min-w-0 rounded-[28px] border border-[#e3e8e2] bg-white p-6 shadow-[0_14px_38px_rgb(15_61_46/5%)] sm:p-8 lg:p-10 dark:border-[#222c25] dark:bg-[#141b16]">
          <div className="mb-7 space-y-2">
            <p className="text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase dark:text-[#98cf93]">
              Formulir Pesan
            </p>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Kirim pesan langsung
            </h2>
            <p className="text-sm leading-relaxed text-[#5d6b62] dark:text-[#9aa89f]">
              Lengkapi data di bawah ini dan ceritakan kebutuhan atau kendala
              Anda.
            </p>
          </div>
          <ContactForm />
        </div>

        <aside className="flex flex-col gap-5">
          <div className="rounded-[24px] border border-[#e3e8e2] bg-[#f6f8f5] p-6 sm:p-7 dark:border-[#222c25] dark:bg-[#141b16]">
            <p className="text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase dark:text-[#98cf93]">
              Saluran Resmi
            </p>
            <h2 className="mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl">
              Informasi kontak
            </h2>

            {hasContactDetails ? (
              <div className="mt-6 space-y-4">
                {profile.email ? (
                  <div className="flex items-start gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#dff4dc] text-[#04430f] dark:bg-[#17301a] dark:text-[#98cf93]">
                      <Mail aria-hidden="true" size={18} />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-medium text-[#5d6b62] dark:text-[#9aa89f]">
                        Email
                      </span>
                      <a
                        className="text-sm font-medium break-all text-[#14201a] transition-colors hover:text-[#0a5a1a] dark:text-[#e9f0ea] dark:hover:text-[#98cf93]"
                        href={`mailto:${profile.email}`}
                      >
                        {profile.email}
                      </a>
                    </div>
                  </div>
                ) : null}

                {profile.phone ? (
                  <div className="flex items-start gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#dff4dc] text-[#04430f] dark:bg-[#17301a] dark:text-[#98cf93]">
                      <Phone aria-hidden="true" size={18} />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-medium text-[#5d6b62] dark:text-[#9aa89f]">
                        Telepon
                      </span>
                      <a
                        className="text-sm font-medium text-[#14201a] transition-colors hover:text-[#0a5a1a] dark:text-[#e9f0ea] dark:hover:text-[#98cf93]"
                        href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`}
                      >
                        {profile.phone}
                      </a>
                    </div>
                  </div>
                ) : null}

                {profile.address ? (
                  <div className="flex items-start gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#dff4dc] text-[#04430f] dark:bg-[#17301a] dark:text-[#98cf93]">
                      <MapPin aria-hidden="true" size={18} />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-medium text-[#5d6b62] dark:text-[#9aa89f]">
                        Alamat
                      </span>
                      <p className="text-sm leading-relaxed text-[#14201a] dark:text-[#e9f0ea]">
                        {profile.address}
                      </p>
                    </div>
                  </div>
                ) : null}

                {socialLinks.length ? (
                  <div className="border-t border-[#e3e8e2] pt-4 dark:border-[#222c25]">
                    <span className="mb-2.5 block text-xs font-medium text-[#5d6b62] dark:text-[#9aa89f]">
                      Media Sosial
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {socialLinks.map(([label, url]) => (
                        <a
                          className="inline-flex items-center gap-1 rounded-full border border-[#e3e8e2] bg-white px-3.5 py-1.5 text-xs font-medium capitalize text-[#14201a] transition hover:border-[#0a5a1a]/40 hover:text-[#0a5a1a] dark:border-[#222c25] dark:bg-[#111813] dark:text-[#e9f0ea] dark:hover:text-[#98cf93]"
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
              <p className="mt-4 rounded-2xl border border-dashed border-[#e3e8e2] p-5 text-sm text-[#5d6b62] dark:border-[#222c25] dark:text-[#9aa89f]">
                Informasi kontak belum tersedia.
              </p>
            )}
          </div>

          {whatsappUrl ? (
            <div className="flex flex-col items-start gap-4 rounded-[24px] bg-[#dff4dc] p-6 text-[#06260c] sm:p-7 dark:bg-[#17301a] dark:text-[#e9f0ea]">
              <span className="grid size-11 place-items-center rounded-2xl bg-white/75 text-[#04430f] dark:bg-white/10 dark:text-[#98cf93]">
                <MessageCircle aria-hidden="true" size={22} />
              </span>
              <div className="space-y-1.5">
                <h3 className="text-xl font-semibold tracking-tight">
                  Butuh respon lebih cepat?
                </h3>
                <p className="text-sm leading-relaxed opacity-85">
                  Hubungi tim CTHI langsung lewat WhatsApp untuk konsultasi
                  singkat atau informasi ketersediaan produk.
                </p>
              </div>
              <a
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0f3d2e] px-5 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#1a5c45] dark:bg-[#dff4dc] dark:text-[#06260c] dark:hover:bg-[#c9ecc5]"
                href={whatsappUrl}
                rel="noreferrer"
                target="_blank"
              >
                Buka WhatsApp <ArrowUpRight aria-hidden="true" size={16} />
              </a>
            </div>
          ) : null}

          <div className="flex flex-col gap-4 rounded-[24px] bg-[#e8e6d2] p-6 text-[#14201a] sm:p-7 dark:bg-[#1d2118] dark:text-[#e9f0ea]">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-white/65 px-3 py-1 text-xs font-medium dark:bg-white/10">
                Pendampingan CTHI
              </span>
              <Sprout
                aria-hidden="true"
                className="text-[#04430f] dark:text-[#98cf93]"
                size={20}
              />
            </div>
            <h3 className="text-xl font-semibold tracking-tight">
              Bagaimana kami dapat membantu?
            </h3>
            <ul className="space-y-2.5 text-sm leading-relaxed text-[#3e4c41] dark:text-[#c7d6ca]">
              {[
                "Konsultasi dan diagnosa kendala kesehatan tanah & tanaman",
                "Program pendampingan budidaya ramah lingkungan",
                "Informasi katalog produk, pemesanan, dan kemitraan",
              ].map((item) => (
                <li className="flex items-start gap-2.5" key={item}>
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-[#0a5a1a] dark:text-[#98cf93]"
                    size={16}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>
    </main>
  )
}
