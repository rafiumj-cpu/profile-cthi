import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Calendar, Camera, MapPin, Pin } from "lucide-react"

import type { PublicActivity } from "@/lib/activities"

export function ActivityCard({
  activity,
  compact = false,
}: {
  activity: Pick<
    PublicActivity,
    "title" | "slug" | "event_date" | "location" | "cover_url"
  > & { is_pinned?: boolean }
  compact?: boolean
}) {
  return (
    <article
      className={`group flex h-full flex-col overflow-hidden border border-border bg-surface transition duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover ${
        compact ? "rounded-2xl sm:rounded-[22px]" : "rounded-[22px]"
      }`}
    >
      <Link
        aria-label={`Lihat dokumentasi ${activity.title}`}
        className="block overflow-hidden"
        href={`/kegiatan/${activity.slug}`}
      >
        <div
          className={`relative overflow-hidden bg-surface-subtle ${
            compact ? "aspect-[4/3] sm:aspect-[16/10]" : "aspect-[16/10]"
          }`}
        >
          {activity.cover_url ? (
            <Image
              alt={activity.title}
              className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              fill
              loading="lazy"
              sizes={
                compact
                  ? "(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                  : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              }
              src={activity.cover_url}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-tone-sky p-4 text-center text-tone-foreground sm:p-6">
              <Camera aria-hidden="true" size={compact ? 22 : 26} />
              <span className="text-[11px] font-semibold tracking-wide uppercase sm:text-xs">
                Dokumentasi kegiatan
              </span>
            </div>
          )}
          {activity.is_pinned ? (
            <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground shadow-sm">
              <Pin aria-hidden="true" className="size-3" />
              Pilihan
            </span>
          ) : null}
        </div>
      </Link>
      <div
        className={`flex flex-1 flex-col ${
          compact ? "gap-2 p-3 sm:gap-3 sm:p-5" : "gap-3 p-5 sm:p-6"
        }`}
      >
        <time
          className={`inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-soft font-semibold text-primary-soft-foreground ${
            compact
              ? "px-2.5 py-0.5 text-[11px] sm:px-3 sm:py-1 sm:text-xs"
              : "px-3 py-1 text-xs"
          }`}
          dateTime={activity.event_date}
        >
          <Calendar aria-hidden="true" size={compact ? 11 : 13} />
          {new Date(`${activity.event_date}T00:00:00`).toLocaleDateString(
            "id-ID",
            {
              day: "numeric",
              month: compact ? "short" : "long",
              year: "numeric",
            }
          )}
        </time>
        <h2
          className={`leading-snug font-semibold tracking-tight text-text transition-colors group-hover:text-primary ${
            compact
              ? "line-clamp-2 text-sm sm:text-base lg:text-lg"
              : "text-lg sm:text-xl"
          }`}
        >
          <Link href={`/kegiatan/${activity.slug}`}>{activity.title}</Link>
        </h2>
        {activity.location ? (
          <p
            className={`inline-flex items-start gap-1.5 text-text-muted ${
              compact ? "text-xs sm:text-sm" : "text-sm"
            }`}
          >
            <MapPin
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-primary"
              size={compact ? 13 : 15}
            />
            <span className={compact ? "line-clamp-1" : ""}>
              {activity.location}
            </span>
          </p>
        ) : null}
        <div
          className={`mt-auto border-t border-border/80 ${
            compact ? "pt-2.5 sm:pt-3.5" : "pt-3.5"
          }`}
        >
          <Link
            className={`inline-flex items-center gap-1.5 font-semibold text-primary transition-all group-hover:gap-2.5 ${
              compact ? "text-xs sm:text-sm" : "text-sm"
            }`}
            href={`/kegiatan/${activity.slug}`}
          >
            Lihat dokumentasi{" "}
            <ArrowRight aria-hidden="true" size={compact ? 14 : 15} />
          </Link>
        </div>
      </div>
    </article>
  )
}
