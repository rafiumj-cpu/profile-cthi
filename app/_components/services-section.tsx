import { ArrowRight, Leaf, Sprout, Stethoscope } from "lucide-react"

const approach = [
  {
    icon: Stethoscope,
    title: "Dengar & diagnosa",
    description:
      "Mulai dari memahami kondisi lahan, tanaman, dan kendala yang dihadapi.",
    toneClass: "bg-[#dff4dc] dark:bg-[#17301a]",
  },
  {
    icon: Sprout,
    title: "Tindak secara alami",
    description:
      "Berikan pendampingan praktik budidaya yang ramah lingkungan dan bertahap.",
    toneClass: "bg-[#e8e6d2] dark:bg-[#1d2118]",
  },
  {
    icon: Leaf,
    title: "Tumbuhkan hasil",
    description:
      "Dukung kesehatan tanah serta penyaluran hasil ke pasar yang tepat.",
    toneClass: "bg-[#dcf0fb] dark:bg-[#14222b]",
  },
]

export function ServicesSection() {
  return (
    <section
      aria-labelledby="services-heading"
      className="mx-auto w-full max-w-[1600px] scroll-mt-24 px-5 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-20 lg:px-16 lg:pb-24"
      id="layanan"
    >
      <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end md:gap-6">
        <div className="flex flex-col gap-2.5">
          <p className="text-xs font-semibold tracking-[0.17em] text-[#0a5a1a] uppercase">
            Pendampingan CTHI
          </p>
          <h2
            className="text-3xl leading-[1.1] font-semibold tracking-tight sm:text-4xl lg:text-5xl"
            id="services-heading"
          >
            Dari kendala menuju hasil
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-[#5d6b62] sm:text-base dark:text-[#9aa89f]">
          Pendampingan singkat dan terarah untuk mendukung kesehatan tanaman,
          tanah, serta kesejahteraan petani.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {approach.map(({ icon: Icon, ...service }, index) => (
          <article
            className={`relative flex min-h-[210px] flex-col items-start rounded-[22px] border border-transparent p-6 text-[#14201a] transition hover:-translate-y-1 hover:shadow-lg sm:min-h-[240px] lg:min-h-[260px] lg:p-7 dark:text-[#e9f0ea] ${service.toneClass}`}
            key={service.title}
          >
            <span className="mb-auto grid size-12 place-items-center rounded-[15px] bg-white/65 text-[#04430f] dark:bg-white/10 dark:text-[#e9f0ea]">
              <Icon aria-hidden="true" size={25} />
            </span>
            <span className="mt-6 mb-2 text-[0.7rem] font-semibold tracking-[0.12em] text-[#48604d] dark:text-[#b7c4ba]">
              0{index + 1} / 03
            </span>
            <h3 className="max-w-[220px] text-xl leading-snug font-semibold tracking-tight sm:text-2xl">
              {service.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#46564a] dark:text-[#b7c4ba]">
              {service.description}
            </p>
            <ArrowRight
              aria-hidden="true"
              className="absolute top-5 right-5 text-[#355a3b] dark:text-[#c4dec2]"
              size={20}
            />
          </article>
        ))}
      </div>
    </section>
  )
}
