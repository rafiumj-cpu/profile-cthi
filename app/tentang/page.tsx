import Image from "next/image"
import type { Metadata } from "next"

import { PublicHeader } from "@/components/public-header"
import { getCompanyProfile, getTeamMembers } from "@/lib/company"

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getCompanyProfile()
  const name = profile.name || "CompCTHI"

  return {
    title: `Tentang ${name}`,
    description:
      profile.tagline ||
      profile.about?.slice(0, 160) ||
      `Profil, visi, misi, sejarah, dan tim ${name}.`,
    alternates: { canonical: "/tentang" },
    openGraph: {
      title: `Tentang ${name}`,
      description: profile.tagline || `Kenali ${name} lebih dekat.`,
      url: "/tentang",
      ...(profile.logo_url ? { images: [profile.logo_url] } : {}),
    },
  }
}

export default async function AboutPage() {
  const [profile, members] = await Promise.all([
    getCompanyProfile(),
    getTeamMembers(),
  ])
  const name = profile.name || "CompCTHI"

  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-background font-outfit">
      <PublicHeader companyName={name} logoUrl={profile.logo_url} />
      <main className="w-full min-w-0 flex-1">
        <section className="border-b bg-[radial-gradient(ellipse_at_90%_0%,rgb(152_207_147/22%),transparent_45%),#04430f] text-white">
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-[1fr_auto] md:items-center md:py-24 max-[760px]:grid-cols-1 max-[560px]:py-[42px]">
            <div className="space-y-5">
              <p className="text-sm font-medium tracking-[0.18em] text-[#98cf93] uppercase">
                Tentang Kami
              </p>
              <h1 className="font-heading text-4xl font-semibold tracking-tight md:text-5xl max-[560px]:text-[clamp(2rem,10vw,2.8rem)] max-[560px]:[overflow-wrap:anywhere]">
                {name}
              </h1>
              {profile.tagline ? (
                <p className="max-w-2xl text-xl text-white/78">
                  {profile.tagline}
                </p>
              ) : null}
            </div>
            {profile.logo_url ? (
              <div className="relative mx-auto size-40 overflow-hidden rounded-2xl border border-white/20 bg-white p-4 md:mx-0 max-[760px]:mx-0">
                <Image
                  alt={`Logo ${name}`}
                  className="object-contain"
                  fill
                  priority
                  sizes="160px"
                  src={profile.logo_url}
                />
              </div>
            ) : null}
          </div>
        </section>

        <div className="mx-auto max-w-6xl space-y-16 px-6 py-14 md:py-20">
          {profile.about ? (
            <section className="max-w-3xl space-y-4">
              <h2 className="font-heading text-2xl font-semibold">
                Tentang {name}
              </h2>
              <p className="leading-8 whitespace-pre-line text-muted-foreground">
                {profile.about}
              </p>
            </section>
          ) : null}

          {profile.history ? (
            <section className="max-w-3xl space-y-4">
              <h2 className="font-heading text-2xl font-semibold">Sejarah</h2>
              <p className="leading-8 whitespace-pre-line text-muted-foreground">
                {profile.history}
              </p>
            </section>
          ) : null}

          {profile.vision ? (
            <section className="grid gap-6 md:grid-cols-2">
              <article className="space-y-3 rounded-2xl border bg-card p-6">
                <h2 className="font-heading text-xl font-semibold">Visi</h2>
                <p className="leading-7 whitespace-pre-line text-muted-foreground">
                  {profile.vision}
                </p>
              </article>
            </section>
          ) : null}

          {profile.founder_name ||
          profile.founder_position ||
          profile.founder_bio ||
          profile.founder_photo_url ? (
            <section className="space-y-7">
              <div className="space-y-2">
                <p className="text-sm font-medium tracking-[0.18em] text-primary uppercase">
                  Pendiri {name}
                </p>
                <h2 className="font-heading text-3xl font-semibold">
                  Profil Founder
                </h2>
              </div>
              <article className="grid gap-6 rounded-2xl border bg-card p-6 sm:grid-cols-[12rem_1fr] sm:items-start">
                {profile.founder_photo_url ? (
                  <div className="relative mx-auto aspect-square w-full max-w-48 overflow-hidden rounded-2xl bg-muted sm:mx-0">
                    <Image
                      alt={`Foto ${profile.founder_name || "founder"}`}
                      className="object-cover"
                      fill
                      sizes="(max-width: 640px) 100vw, 192px"
                      src={profile.founder_photo_url}
                    />
                  </div>
                ) : null}
                <div className="space-y-3">
                  {profile.founder_name ? (
                    <h3 className="font-heading text-xl font-semibold">
                      {profile.founder_name}
                    </h3>
                  ) : null}
                  {profile.founder_position ? (
                    <p className="text-sm text-muted-foreground">
                      {profile.founder_position}
                    </p>
                  ) : null}
                  {profile.founder_bio ? (
                    <p className="leading-8 whitespace-pre-line text-muted-foreground">
                      {profile.founder_bio}
                    </p>
                  ) : null}
                </div>
              </article>
            </section>
          ) : null}

          {members.length ? (
            <section className="space-y-7">
              <div className="space-y-2">
                <p className="text-sm font-medium tracking-[0.18em] text-primary uppercase">
                  Orang-orang di balik {name}
                </p>
                <h2 className="font-heading text-3xl font-semibold">
                  Tim Kami
                </h2>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {members.map((member) => (
                  <article
                    className="overflow-hidden rounded-2xl border bg-card"
                    key={member.id}
                  >
                    <div className="relative aspect-[4/3] bg-muted">
                      {member.photo_url ? (
                        <Image
                          alt={`Foto ${member.name}`}
                          className="object-cover"
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          src={member.photo_url}
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="flex h-full items-center justify-center font-heading text-5xl font-semibold text-muted-foreground/50"
                        >
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1 p-5">
                      <h3 className="font-heading text-lg font-semibold">
                        {member.name}
                      </h3>
                      {member.position ? (
                        <p className="text-sm text-muted-foreground">
                          {member.position}
                        </p>
                      ) : null}
                      {member.bio ? (
                        <p className="pt-2 text-sm leading-7 whitespace-pre-line text-muted-foreground">
                          {member.bio}
                        </p>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {profile.address ||
          profile.email ||
          profile.phone ||
          profile.whatsapp ||
          Object.keys(profile.social_links).length > 0 ? (
            <section className="space-y-4 border-t pt-8">
              <h2 className="font-heading text-2xl font-semibold">
                Hubungi Kami
              </h2>
              <address className="grid gap-3 text-sm text-muted-foreground not-italic sm:grid-cols-2">
                {profile.address ? <p>{profile.address}</p> : null}
                {profile.email ? (
                  <p>
                    Email:{" "}
                    <a
                      className="text-foreground underline-offset-4 hover:underline"
                      href={`mailto:${profile.email}`}
                    >
                      {profile.email}
                    </a>
                  </p>
                ) : null}
                {profile.phone ? (
                  <p>
                    Telepon:{" "}
                    <a
                      className="text-foreground underline-offset-4 hover:underline"
                      href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`}
                    >
                      {profile.phone}
                    </a>
                  </p>
                ) : null}
                {profile.whatsapp ? (
                  <p>
                    WhatsApp:{" "}
                    <a
                      className="text-foreground underline-offset-4 hover:underline"
                      href={`https://wa.me/${profile.whatsapp.replace(/\D/g, "")}`}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {profile.whatsapp}
                    </a>
                  </p>
                ) : null}
                {Object.entries(profile.social_links).map(([network, url]) => (
                  <p key={network}>
                    {network.charAt(0).toUpperCase() + network.slice(1)}:{" "}
                    <a
                      className="text-foreground underline-offset-4 hover:underline"
                      href={url}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {url}
                    </a>
                  </p>
                ))}
              </address>
            </section>
          ) : null}
        </div>
      </main>
      <footer className="mt-auto border-t border-[#e3e8e2] px-4 py-6 text-center text-[0.86rem] text-[#5d6b62] dark:border-border dark:text-muted-foreground">
        © {new Date().getFullYear()} {name}
      </footer>
    </div>
  )
}
