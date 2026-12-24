import Image from "next/image"
import type { Metadata } from "next"
import { BookOpen, Eye, History, Leaf, Sprout, Target } from "lucide-react"

import { JsonLd } from "@/components/json-ld"
import {
  MotionFadeIn,
  MotionStagger,
  MotionStaggerItem,
} from "@/components/motion"
import { PublicPageHero } from "@/components/public-page-hero"
import { Card, CardContent, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { getCompanyProfile, getTeamMembers } from "@/lib/company"
import { buildOrganizationJsonLd } from "@/lib/seo"
import { getSiteUrl } from "@/lib/site"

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

const containerClass = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8"

export default async function AboutPage() {
  const [profile, members] = await Promise.all([
    getCompanyProfile(),
    getTeamMembers(),
  ])
  const name = profile.name || "CompCTHI"
  const siteUrl = getSiteUrl()
  const organizationJsonLd = buildOrganizationJsonLd({ profile, siteUrl })
  const hasFounder = Boolean(
    profile.founder_name ||
    profile.founder_position ||
    profile.founder_bio ||
    profile.founder_photo_url
  )

  return (
    <main className="w-full min-w-0 flex-1">
      <JsonLd data={organizationJsonLd} />
      <PublicPageHero
        aside={
          profile.logo_url ? (
            <div className="flex items-center gap-4 rounded-3xl border border-hero-border bg-hero-foreground/10 p-4 backdrop-blur-md sm:p-5">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-full border-4 border-brand-badge-bg bg-brand-badge-bg shadow-elevated sm:size-24">
                <Image
                  alt={`Logo ${name}`}
                  className="object-cover"
                  fill
                  priority
                  sizes="96px"
                  src={profile.logo_url}
                />
              </div>
              <div className="hidden max-w-[200px] sm:block">
                <span className="block text-xs font-semibold tracking-[0.14em] text-hero-eyebrow uppercase">
                  Identitas Resmi
                </span>
                <strong className="mt-1 block text-base leading-snug font-semibold text-hero-foreground">
                  Clinic Tanaman Hortikultura Indonesia
                </strong>
              </div>
            </div>
          ) : null
        }
        backHref="/#tentang"
        badges={[
          "Tanah sehat",
          "Budidaya berkelanjutan",
          "Petani maju & sejahtera",
        ]}
        description={
          profile.tagline ||
          "Memadukan ilmu budidaya ramah lingkungan dengan pendampingan langsung demi ekosistem pertanian Indonesia yang sehat."
        }
        eyebrow="Tentang Kami"
        title={name}
      />

      {profile.about || profile.history ? (
        <section className={`${containerClass} py-12 sm:py-16`}>
          <MotionStagger
            className={`grid grid-cols-1 gap-6 lg:gap-8 ${
              profile.about && profile.history
                ? "lg:grid-cols-2"
                : "lg:grid-cols-[1.2fr_0.8fr]"
            }`}
          >
            {profile.about ? (
              <MotionStaggerItem>
                <article className="flex h-full flex-col gap-5 rounded-[26px] border border-border bg-surface p-7 sm:p-9">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
                      <BookOpen aria-hidden="true" size={20} />
                    </span>
                    <div>
                      <p className="text-xs font-semibold tracking-[0.17em] text-primary uppercase">
                        Profil Perusahaan
                      </p>
                      <h2 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
                        Mengenal {name}
                      </h2>
                    </div>
                  </div>
                  <p className="text-base leading-8 whitespace-pre-line text-text-muted">
                    {profile.about}
                  </p>
                </article>
              </MotionStaggerItem>
            ) : null}

            {profile.history ? (
              <MotionStaggerItem>
                <article className="flex h-full flex-col gap-5 rounded-[26px] border border-border bg-surface-subtle p-7 sm:p-9">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-tone-sand text-primary">
                      <History aria-hidden="true" size={20} />
                    </span>
                    <div>
                      <p className="text-xs font-semibold tracking-[0.17em] text-primary uppercase">
                        Perjalanan Kami
                      </p>
                      <h2 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
                        Sejarah
                      </h2>
                    </div>
                  </div>
                  <p className="text-base leading-8 whitespace-pre-line text-text-muted">
                    {profile.history}
                  </p>
                </article>
              </MotionStaggerItem>
            ) : (
              <MotionStaggerItem>
                <aside className="relative flex h-full flex-col justify-between overflow-hidden rounded-[26px] bg-tone-green p-7 text-tone-foreground sm:p-9">
                  <span className="grid size-12 place-items-center rounded-2xl bg-tone-icon-bg text-primary">
                    <Sprout aria-hidden="true" size={24} />
                  </span>
                  <div className="mt-8 space-y-2">
                    <p className="text-xs font-semibold tracking-[0.17em] text-tone-muted uppercase">
                      Komitmen CTHI
                    </p>
                    <h2 className="text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
                      Alam terjaga, petani berdaya.
                    </h2>
                    <p className="text-sm leading-relaxed text-tone-muted">
                      Kami mendampingi petani dengan pendekatan holistik dari
                      kesehatan tanah hingga panen yang bernilai.
                    </p>
                  </div>
                </aside>
              </MotionStaggerItem>
            )}
          </MotionStagger>
        </section>
      ) : null}

      {profile.vision || profile.mission ? (
        <section className="bg-surface-subtle py-12 sm:py-16">
          <div className={containerClass}>
            <div className="mb-8 flex flex-col gap-2.5">
              <p className="text-xs font-semibold tracking-[0.17em] text-primary uppercase">
                Arah &amp; Prinsip
              </p>
              <h2 className="text-3xl leading-[1.1] font-semibold tracking-tight text-text sm:text-4xl">
                Visi dan misi kami
              </h2>
            </div>

            <div
              className={`grid grid-cols-1 gap-5 ${
                profile.vision && profile.mission ? "md:grid-cols-2" : ""
              }`}
            >
              {profile.vision ? (
                <article className="flex flex-col gap-4 rounded-[24px] bg-tone-green p-7 text-tone-foreground sm:p-9">
                  <div className="flex items-center justify-between gap-4">
                    <span className="grid size-12 place-items-center rounded-[15px] bg-tone-icon-bg text-primary">
                      <Eye aria-hidden="true" size={22} />
                    </span>
                    <span className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
                      01 / Visi
                    </span>
                  </div>
                  <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    Visi
                  </h3>
                  <p className="text-base leading-8 whitespace-pre-line text-tone-muted">
                    {profile.vision}
                  </p>
                </article>
              ) : null}

              {profile.mission ? (
                <article className="flex flex-col gap-4 rounded-[24px] bg-tone-sand p-7 text-tone-foreground sm:p-9">
                  <div className="flex items-center justify-between gap-4">
                    <span className="grid size-12 place-items-center rounded-[15px] bg-tone-icon-bg text-primary">
                      <Target aria-hidden="true" size={22} />
                    </span>
                    <span className="text-xs font-semibold tracking-[0.14em] text-tone-muted uppercase">
                      02 / Misi
                    </span>
                  </div>
                  <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    Misi
                  </h3>
                  <p className="text-base leading-8 whitespace-pre-line text-tone-muted">
                    {profile.mission}
                  </p>
                </article>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {hasFounder ? (
        <section className={`${containerClass} py-12 sm:py-16`}>
          <div className="mb-8 flex flex-col gap-2.5">
            <p className="text-xs font-semibold tracking-[0.17em] text-primary uppercase">
              Pendiri {name}
            </p>
            <h2 className="text-3xl leading-[1.1] font-semibold tracking-tight text-text sm:text-4xl">
              Profil Founder
            </h2>
          </div>

          <article className="grid grid-cols-1 gap-7 rounded-[28px] border border-border bg-surface p-6 shadow-surface sm:grid-cols-[15rem_1fr] sm:items-start sm:p-8 lg:gap-10 lg:p-10">
            {profile.founder_photo_url ? (
              <div className="relative mx-auto aspect-square w-full max-w-60 overflow-hidden rounded-[22px] bg-surface-subtle sm:mx-0">
                <Image
                  alt={`Foto ${profile.founder_name || "founder"}`}
                  className="object-cover"
                  fill
                  sizes="(max-width: 640px) 100vw, 240px"
                  src={profile.founder_photo_url}
                />
              </div>
            ) : null}
            <div className="flex flex-col items-start gap-3">
              {profile.founder_position ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3.5 py-1 text-xs font-semibold text-primary-soft-foreground">
                  <Leaf aria-hidden="true" size={13} />
                  {profile.founder_position}
                </span>
              ) : null}
              {profile.founder_name ? (
                <h3 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
                  {profile.founder_name}
                </h3>
              ) : null}
              {profile.founder_bio ? (
                <p className="mt-1 text-base leading-8 whitespace-pre-line text-text-muted">
                  {profile.founder_bio}
                </p>
              ) : null}
            </div>
          </article>
        </section>
      ) : null}

      {members.length ? (
        <section className="bg-surface-subtle py-12 sm:py-16 lg:py-20">
          <div className={containerClass}>
            <MotionFadeIn className="mx-auto mb-10 max-w-2xl space-y-2.5 text-center sm:mb-14">
              <p className="text-xs font-semibold tracking-[0.17em] text-primary uppercase">
                Orang-orang di balik {name}
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-text md:text-3xl lg:text-4xl">
                Tim Kami
              </h2>
              <p className="text-base text-text-muted sm:text-lg">
                Kenali tim berdedikasi yang mendampingi petani dan menghadirkan
                solusi pertanian bersama kami.
              </p>
            </MotionFadeIn>

            <MotionStagger className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
              {members.map((member) => (
                <MotionStaggerItem key={member.id}>
                  <Card className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface pt-0 shadow-none transition-all duration-300 hover:-translate-y-1 hover:border-primary/45 hover:ring-1 hover:ring-primary/35 sm:rounded-[22px]">
                    <div className="relative h-32 w-full overflow-hidden bg-surface-subtle sm:h-52 lg:h-60">
                      {member.photo_url ? (
                        <Image
                          alt={`Foto ${member.name}`}
                          className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          src={member.photo_url}
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="flex h-full items-center justify-center bg-gradient-to-br from-primary-soft to-hero-sky-top text-3xl font-bold text-primary-soft-foreground sm:text-5xl"
                        >
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <CardContent className="flex flex-1 flex-col gap-2 p-3 text-sm sm:gap-3 sm:p-5 sm:text-base">
                      <CardTitle className="line-clamp-1 text-sm font-semibold tracking-tight text-text sm:line-clamp-none sm:text-lg">
                        {member.name}
                      </CardTitle>
                      <Separator />
                      <div className="space-y-1 text-xs text-text-muted sm:space-y-1.5 sm:text-sm">
                        {member.position ? (
                          <p className="line-clamp-1 font-medium text-primary sm:line-clamp-none">
                            {member.position}
                          </p>
                        ) : null}
                        {member.bio ? (
                          <p className="line-clamp-2 leading-snug whitespace-pre-line sm:line-clamp-none sm:leading-relaxed">
                            {member.bio}
                          </p>
                        ) : null}
                      </div>
                    </CardContent>
                  </Card>
                </MotionStaggerItem>
              ))}
            </MotionStagger>
          </div>
        </section>
      ) : null}
    </main>
  )
}
