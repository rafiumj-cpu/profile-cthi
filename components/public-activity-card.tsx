import Image from "next/image"
import Link from "next/link"

import type { PublicActivity } from "@/lib/activities"

export function PublicActivityCard({
  activity,
}: {
  activity: Pick<
    PublicActivity,
    "title" | "slug" | "event_date" | "location" | "cover_url"
  >
}) {
  return (
    <article className="overflow-hidden rounded-xl border bg-card">
      <Link
        aria-label={`Lihat dokumentasi ${activity.title}`}
        className="block"
        href={`/kegiatan/${activity.slug}`}
      >
        <div className="relative aspect-[16/10] bg-muted">
          {activity.cover_url ? (
            <Image
              alt={activity.title}
              className="object-cover"
              fill
              loading="lazy"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              src={activity.cover_url}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              Dokumentasi kegiatan
            </div>
          )}
        </div>
      </Link>
      <div className="space-y-2 p-5">
        <time
          className="text-sm text-muted-foreground"
          dateTime={activity.event_date}
        >
          {new Date(`${activity.event_date}T00:00:00`).toLocaleDateString(
            "id-ID",
            { day: "numeric", month: "long", year: "numeric" }
          )}
        </time>
        <h2 className="font-heading text-xl leading-snug font-semibold">
          <Link
            className="hover:text-primary"
            href={`/kegiatan/${activity.slug}`}
          >
            {activity.title}
          </Link>
        </h2>
        {activity.location ? (
          <p className="text-sm text-muted-foreground">{activity.location}</p>
        ) : null}
      </div>
    </article>
  )
}
