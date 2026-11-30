import { Leaf, Sprout, Stethoscope } from "lucide-react"

import {
  MotionFadeIn,
  MotionStagger,
  MotionStaggerItem,
} from "@/components/motion"

const approach = [
  {
    icon: Stethoscope,
    title: "Dengar & diagnosa",
    description:
      "Mulai dari memahami kondisi lahan, tanaman, dan kendala yang dihadapi.",
    toneClass: "bg-tone-green",
  },
  {
    icon: Sprout,
    title: "Tindak secara alami",
    description:
      "Berikan pendampingan praktik budidaya yang ramah lingkungan dan bertahap.",
    toneClass: "bg-tone-sand",
  },
  {
    icon: Leaf,
    title: "Tumbuhkan hasil",
    description:
      "Dukung kesehatan tanah serta penyaluran hasil ke pasar yang tepat.",
    toneClass: "bg-tone-sky",
  },
]

export function ServicesSection() {
  return (
    <section
      aria-labelledby="services-heading"
      className="scroll-mt-20 bg-surface-subtle py-10 sm:py-14 lg:py-16"
      id="layanan"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <MotionFadeIn className="mb-6 flex flex-col items-start justify-between gap-3 sm:mb-8 md:flex-row md:items-end md:gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
              Pendampingan CTHI
            </p>
            <h2
              className="text-2xl leading-tight font-semibold tracking-tight text-text sm:text-3xl lg:text-[2.125rem]"
              id="services-heading"
            >
              Dari kendala menuju hasil
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-text-muted sm:text-[0.95rem]">
            Pendampingan singkat dan terarah untuk mendukung kesehatan tanaman,
            tanah, serta kesejahteraan petani.
          </p>
        </MotionFadeIn>

        <MotionStagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {approach.map(({ icon: Icon, ...service }, index) => (
            <MotionStaggerItem
              className={index === 2 ? "sm:col-span-2 lg:col-span-1" : ""}
              hoverLift
              key={service.title}
            >
              <article
                className={`flex h-full min-h-[165px] flex-col items-start rounded-2xl border border-border/70 p-5 text-tone-foreground shadow-surface transition-shadow hover:shadow-card-hover sm:min-h-[180px] sm:p-6 ${service.toneClass}`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-tone-icon-bg text-primary">
                    <Icon aria-hidden="true" size={20} />
                  </span>
                  <span className="text-[0.7rem] font-semibold tracking-[0.12em] text-tone-muted">
                    0{index + 1} / 03
                  </span>
                </div>
                <h3 className="mt-4 text-lg leading-snug font-semibold tracking-tight sm:text-xl">
                  {service.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-tone-muted">
                  {service.description}
                </p>
              </article>
            </MotionStaggerItem>
          ))}
        </MotionStagger>
      </div>
    </section>
  )
}
