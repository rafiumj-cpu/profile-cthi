import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Calendar, Camera, MapPin } from "lucide-react"

import type { PublicActivity } from "@/lib/activities"

export function ActivityCard({
  activity,
}: {
  activity: Pick<
    PublicActivity,
    "title" | "slug" | "event_date" | "location" | "cover_url"
  >
}) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-border bg-surface transition duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover">
      <Link
        aria-label={`Lihat dokumentasi ${activity.title}`}
        className="block overflow-hidden"
        href={`/kegiatan/${activity.slug}`}
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-surface-subtle">
          {activity.cover_url ? (
            <Image
              alt={activity.title}
              className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              fill
              loading="lazy"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              src={activity.cover_url}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-tone-sky p-6 text-center text-tone-foreground">
              <Camera aria-hidden="true" size={26} />
              <span className="text-xs font-semibold tracking-wide uppercase">
                Dokumentasi kegiatan
              </span>
            </div>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <time
          className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary-soft-foreground"
          dateTime={activity.event_date}
        >
          <Calendar aria-hidden="true" size={13} />
          {new Date(`${activity.event_date}T00:00:00`).toLocaleDateString(
            "id-ID",
            { day: "numeric", month: "long", year: "numeric" }
          )}
        </time>
        <h2 className="text-lg leading-snug font-semibold tracking-tight text-text transition-colors group-hover:text-primary sm:text-xl">
          <Link href={`/kegiatan/${activity.slug}`}>{activity.title}</Link>
        </h2>
        {activity.location ? (
          <p className="inline-flex items-start gap-1.5 text-sm text-text-muted">
            <MapPin
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-primary"
              size={15}
            />
            <span>{activity.location}</span>
          </p>
        ) : null}
        <div className="mt-auto border-t border-border/80 pt-3.5">
          <Link
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-all group-hover:gap-2.5"
            href={`/kegiatan/${activity.slug}`}
          >
            Lihat dokumentasi <ArrowRight aria-hidden="true" size={15} />
          </Link>
        </div>
      </div>
    </article>
  )
}
