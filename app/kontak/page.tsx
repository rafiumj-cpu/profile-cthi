import type { Metadata } from "next"
import { Mail, MapPin, Phone } from "lucide-react"

import { ContactForm } from "@/components/contact-form"
import { PublicHeader } from "@/components/public-header"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getCompanyProfile } from "@/lib/company"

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

export default async function ContactPage() {
  const profile = await getCompanyProfile()
  const name = profile.name || "CompCTHI"

  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-background font-outfit">
      <PublicHeader companyName={name} logoUrl={profile.logo_url} />
      <main className="mx-auto grid w-full min-w-0 max-w-6xl flex-1 gap-10 px-6 py-12 md:grid-cols-[minmax(0,1fr)_20rem] md:py-20">
        <section className="min-w-0 space-y-8">
          <header className="space-y-3">
            <p className="text-sm font-medium tracking-[0.18em] text-primary uppercase">
              Hubungi Kami
            </p>
            <h1 className="font-heading text-[clamp(2.3rem,5vw,4rem)] font-semibold tracking-tight">
              Mari terhubung
            </h1>
            <p className="max-w-2xl text-muted-foreground">
              Kirim pertanyaan atau pesan kepada tim kami. Pesan akan diteruskan
              ke inbox dan ditinjau oleh staf.
            </p>
          </header>
          <Card className="min-w-0 rounded-[20px] border-[#e3e8e2] shadow-[0_10px_28px_rgb(20_32_26/4%)] dark:border-border">
            <CardHeader className="px-[clamp(18px,3vw,28px)] pt-[clamp(18px,3vw,28px)] pb-3">
              <CardTitle>Kirim pesan</CardTitle>
            </CardHeader>
            <CardContent className="px-[clamp(18px,3vw,28px)] pt-4 pb-[clamp(18px,3vw,28px)]">
              <ContactForm />
            </CardContent>
          </Card>
        </section>

        <aside className="space-y-4">
          <h2 className="font-heading text-xl font-semibold">
            Informasi kontak
          </h2>
          {profile.email || profile.phone || profile.address ? (
            <Card className="min-w-0 rounded-[20px] border-[#e3e8e2] shadow-[0_10px_28px_rgb(20_32_26/4%)] dark:border-border">
              <CardContent className="gap-5 px-[clamp(18px,3vw,28px)] pt-4 pb-[clamp(18px,3vw,28px)]">
                {profile.email ? (
                  <div className="flex items-start gap-3">
                    <Mail
                      aria-hidden="true"
                      className="mt-0.5 size-4 text-primary"
                    />
                    <a
                      className="break-all text-sm underline-offset-4 hover:underline"
                      href={`mailto:${profile.email}`}
                    >
                      {profile.email}
                    </a>
                  </div>
                ) : null}
                {profile.phone ? (
                  <div className="flex items-start gap-3">
                    <Phone
                      aria-hidden="true"
                      className="mt-0.5 size-4 text-primary"
                    />
                    <a
                      className="text-sm underline-offset-4 hover:underline"
                      href={`tel:${profile.phone}`}
                    >
                      {profile.phone}
                    </a>
                  </div>
                ) : null}
                {profile.address ? (
                  <div className="flex items-start gap-3">
                    <MapPin
                      aria-hidden="true"
                      className="mt-0.5 size-4 text-primary"
                    />
                    <p className="text-sm text-muted-foreground">
                      {profile.address}
                    </p>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ) : (
            <p className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">
              Informasi kontak belum tersedia.
            </p>
          )}
        </aside>
      </main>
      <footer className="mt-auto border-t border-[#e3e8e2] px-4 py-6 text-center text-[0.86rem] text-[#5d6b62] dark:border-border dark:text-muted-foreground">
        © {new Date().getFullYear()} {name}
      </footer>
    </div>
  )
}
