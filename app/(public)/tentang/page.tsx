import Image from "next/image"
import type { Metadata } from "next"
import { BookOpen, Eye, History, Leaf, Sprout, Target } from "lucide-react"

import { PublicPageHero } from "@/components/public-page-hero"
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

const containerClass = "mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-16"

export default async function AboutPage() {
  const [profile, members] = await Promise.all([
    getCompanyProfile(),
    getTeamMembers(),
  ])
  const name = profile.name || "CompCTHI"
  const hasFounder = Boolean(
    profile.founder_name ||
    profile.founder_position ||
    profile.founder_bio ||
    profile.founder_photo_url
  )

  return (
    <main className="w-full min-w-0 flex-1">
      <PublicPageHero
        aside={
          profile.logo_url ? (
            <div className="flex items-center gap-4 rounded-3xl border border-white/15 bg-white/10 p-4 backdrop-blur-md sm:p-5">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-full border-4 border-white bg-white shadow-lg sm:size-24">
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
                <span className="block text-xs font-semibold tracking-[0.14em] text-[#98cf93] uppercase">
                  Identitas Resmi
                </span>
                <strong className="mt-1 block text-base leading-snug font-semibold text-white">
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
        <section className={`${containerClass} py-14 sm:py-20`}>
          <div
            className={`grid grid-cols-1 gap-6 lg:gap-8 ${
              profile.about && profile.history
                ? "lg:grid-cols-2"
                : "lg:grid-cols-[1.2fr_0.8fr]"
            }`}
          >
            {profile.about ? (
              <article className="flex flex-col gap-5 rounded-[26px] border border-[#e3e8e2] bg-white p-7 sm:p-9 dark:border-[#222c25] dark:bg-[#141b16]">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#dff4dc] text-[#04430f] dark:bg-[#17301a] dark:text-[#98cf93]">
                    <BookOpen aria-hidden="true" size={20} />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase dark:text-[#98cf93]">
                      Profil Perusahaan
                    </p>
                    <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                      Mengenal {name}
                    </h2>
                  </div>
                </div>
                <p className="text-base leading-8 whitespace-pre-line text-[#5d6b62] dark:text-[#9aa89f]">
                  {profile.about}
                </p>
              </article>
            ) : null}

            {profile.history ? (
              <article className="flex flex-col gap-5 rounded-[26px] border border-[#e3e8e2] bg-[#f6f8f5] p-7 sm:p-9 dark:border-[#222c25] dark:bg-[#111813]">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#e8e6d2] text-[#04430f] dark:bg-[#1d2118] dark:text-[#98cf93]">
                    <History aria-hidden="true" size={20} />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase dark:text-[#98cf93]">
                      Perjalanan Kami
                    </p>
                    <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                      Sejarah
                    </h2>
                  </div>
                </div>
                <p className="text-base leading-8 whitespace-pre-line text-[#5d6b62] dark:text-[#9aa89f]">
                  {profile.history}
                </p>
              </article>
            ) : (
              <aside className="relative flex flex-col justify-between overflow-hidden rounded-[26px] bg-gradient-to-br from-[#dff4dc] via-[#c7eac2] to-[#a8d8a3] p-7 text-[#06260c] sm:p-9 dark:from-[#17301a] dark:via-[#122615] dark:to-[#0f2112] dark:text-[#e9f0ea]">
                <span className="grid size-12 place-items-center rounded-2xl bg-white/70 text-[#04430f] dark:bg-white/10 dark:text-[#98cf93]">
                  <Sprout aria-hidden="true" size={24} />
                </span>
                <div className="mt-8 space-y-2">
                  <p className="text-xs font-semibold tracking-[0.17em] uppercase opacity-75">
                    Komitmen CTHI
                  </p>
                  <h2 className="text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
                    Alam terjaga, petani berdaya.
                  </h2>
                  <p className="text-sm leading-relaxed opacity-85">
                    Kami mendampingi petani dengan pendekatan holistik dari
                    kesehatan tanah hingga panen yang bernilai.
                  </p>
                </div>
              </aside>
            )}
          </div>
        </section>
      ) : null}

      {profile.vision || profile.mission ? (
        <section className="bg-[#f6f8f5] py-14 sm:py-20 dark:bg-[#111813]">
          <div className={containerClass}>
            <div className="mb-8 flex flex-col gap-2.5">
              <p className="text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase dark:text-[#98cf93]">
                Arah &amp; Prinsip
              </p>
              <h2 className="text-3xl leading-[1.1] font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                Visi dan misi kami
              </h2>
            </div>

            <div
              className={`grid grid-cols-1 gap-5 ${
                profile.vision && profile.mission ? "md:grid-cols-2" : ""
              }`}
            >
              {profile.vision ? (
                <article className="flex flex-col gap-4 rounded-[24px] bg-[#dff4dc] p-7 text-[#14201a] sm:p-9 dark:bg-[#17301a] dark:text-[#e9f0ea]">
                  <div className="flex items-center justify-between gap-4">
                    <span className="grid size-12 place-items-center rounded-[15px] bg-white/70 text-[#04430f] dark:bg-white/10 dark:text-[#98cf93]">
                      <Eye aria-hidden="true" size={22} />
                    </span>
                    <span className="text-xs font-semibold tracking-[0.14em] text-[#355a3b] uppercase dark:text-[#98cf93]">
                      01 / Visi
                    </span>
                  </div>
                  <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    Visi
                  </h3>
                  <p className="text-base leading-8 whitespace-pre-line text-[#364b3b] dark:text-[#c7d6ca]">
                    {profile.vision}
                  </p>
                </article>
              ) : null}

              {profile.mission ? (
                <article className="flex flex-col gap-4 rounded-[24px] bg-[#e8e6d2] p-7 text-[#14201a] sm:p-9 dark:bg-[#1d2118] dark:text-[#e9f0ea]">
                  <div className="flex items-center justify-between gap-4">
                    <span className="grid size-12 place-items-center rounded-[15px] bg-white/70 text-[#04430f] dark:bg-white/10 dark:text-[#98cf93]">
                      <Target aria-hidden="true" size={22} />
                    </span>
                    <span className="text-xs font-semibold tracking-[0.14em] text-[#48604d] uppercase dark:text-[#b7c4ba]">
                      02 / Misi
                    </span>
                  </div>
                  <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    Misi
                  </h3>
                  <p className="text-base leading-8 whitespace-pre-line text-[#46564a] dark:text-[#c7d6ca]">
                    {profile.mission}
                  </p>
                </article>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {hasFounder ? (
        <section className={`${containerClass} py-14 sm:py-20`}>
          <div className="mb-8 flex flex-col gap-2.5">
            <p className="text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase dark:text-[#98cf93]">
              Pendiri {name}
            </p>
            <h2 className="text-3xl leading-[1.1] font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Profil Founder
            </h2>
          </div>

          <article className="grid grid-cols-1 gap-7 rounded-[28px] border border-[#e3e8e2] bg-white p-6 shadow-[0_14px_38px_rgb(15_61_46/5%)] sm:grid-cols-[15rem_1fr] sm:items-start sm:p-8 lg:gap-10 lg:p-10 dark:border-[#222c25] dark:bg-[#141b16]">
            {profile.founder_photo_url ? (
              <div className="relative mx-auto aspect-square w-full max-w-60 overflow-hidden rounded-[22px] bg-[#f6f8f5] sm:mx-0 dark:bg-[#1a241d]">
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
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dff4dc] px-3.5 py-1 text-xs font-semibold text-[#06260c] dark:bg-[#17301a] dark:text-[#98cf93]">
                  <Leaf aria-hidden="true" size={13} />
                  {profile.founder_position}
                </span>
              ) : null}
              {profile.founder_name ? (
                <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  {profile.founder_name}
                </h3>
              ) : null}
              {profile.founder_bio ? (
                <p className="mt-1 text-base leading-8 whitespace-pre-line text-[#5d6b62] dark:text-[#9aa89f]">
                  {profile.founder_bio}
                </p>
              ) : null}
            </div>
          </article>
        </section>
      ) : null}

      {members.length ? (
        <section className="bg-[#f6f8f5] py-14 sm:py-20 dark:bg-[#111813]">
          <div className={containerClass}>
            <div className="mb-8 flex flex-col gap-2.5">
              <p className="text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase dark:text-[#98cf93]">
                Orang-orang di balik {name}
              </p>
              <h2 className="text-3xl leading-[1.1] font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                Tim Kami
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {members.map((member) => (
                <article
                  className="group flex flex-col overflow-hidden rounded-[22px] border border-[#e3e8e2] bg-white transition duration-200 hover:-translate-y-1 hover:border-[#0a5a1a]/30 hover:shadow-[0_18px_40px_rgb(15_61_46/10%)] dark:border-[#222c25] dark:bg-[#141b16]"
                  key={member.id}
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#f6f8f5] dark:bg-[#1a241d]">
                    {member.photo_url ? (
                      <Image
                        alt={`Foto ${member.name}`}
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        src={member.photo_url}
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-full items-center justify-center bg-gradient-to-br from-[#dff4dc] to-[#b8e2b3] text-5xl font-bold text-[#04430f]/75 dark:from-[#17301a] dark:to-[#0f2112] dark:text-[#98cf93]"
                      >
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-5 sm:p-6">
                    {member.position ? (
                      <span className="w-fit rounded-full bg-[#dff4dc] px-3 py-0.5 text-xs font-semibold text-[#06260c] dark:bg-[#17301a] dark:text-[#98cf93]">
                        {member.position}
                      </span>
                    ) : null}
                    <h3 className="text-lg font-semibold tracking-tight sm:text-xl">
                      {member.name}
                    </h3>
                    {member.bio ? (
                      <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-[#5d6b62] dark:text-[#9aa89f]">
                        {member.bio}
                      </p>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

    </main>
  )
}
