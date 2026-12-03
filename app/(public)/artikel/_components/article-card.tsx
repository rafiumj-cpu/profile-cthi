import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BookOpen, Calendar, Pin } from "lucide-react"

import type { PublicArticle } from "@/lib/articles"

export function ArticleCard({
  article,
  compact = false,
}: {
  article: PublicArticle
  compact?: boolean
}) {
  return (
    <article
      className={`group flex h-full flex-col overflow-hidden border border-border bg-surface transition duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover ${
        compact ? "rounded-2xl sm:rounded-[22px]" : "rounded-[22px]"
      }`}
    >
      <Link
        aria-label={`Baca ${article.title}`}
        className="block overflow-hidden"
        href={`/artikel/${article.slug}`}
      >
        <div
          className={`relative overflow-hidden bg-surface-subtle ${
            compact ? "aspect-[4/3] sm:aspect-[16/9]" : "aspect-[16/9]"
          }`}
        >
          {article.cover_url ? (
            <Image
              alt=""
              className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              fill
              sizes={
                compact
                  ? "(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                  : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              }
              src={article.cover_url}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-tone-sand p-4 text-center text-tone-foreground sm:p-6">
              <BookOpen aria-hidden="true" size={compact ? 22 : 26} />
              <span className="text-[11px] font-semibold tracking-wide uppercase sm:text-xs">
                Wawasan CTHI
              </span>
            </div>
          )}
          {article.is_pinned ? (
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
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-text-muted sm:gap-2 sm:text-xs">
          {article.categories?.name ? (
            <span
              className={`rounded-full bg-primary-soft font-semibold text-primary-soft-foreground ${
                compact ? "px-2 py-0.5 sm:px-3 sm:py-1" : "px-3 py-1"
              }`}
            >
              {article.categories.name}
            </span>
          ) : null}
          {article.published_at ? (
            <time
              className={`items-center gap-1 ${
                compact ? "hidden sm:inline-flex" : "inline-flex"
              }`}
              dateTime={article.published_at}
            >
              <Calendar aria-hidden="true" size={12} />
              {new Date(article.published_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </time>
          ) : null}
        </div>
        <h2
          className={`leading-snug font-semibold tracking-tight text-text transition-colors group-hover:text-primary ${
            compact
              ? "line-clamp-2 text-sm sm:text-base lg:text-lg"
              : "text-lg sm:text-xl"
          }`}
        >
          <Link href={`/artikel/${article.slug}`}>{article.title}</Link>
        </h2>
        {article.excerpt ? (
          <p
            className={`leading-relaxed text-text-muted ${
              compact
                ? "line-clamp-2 text-xs sm:text-sm"
                : "line-clamp-3 text-sm"
            }`}
          >
            {article.excerpt}
          </p>
        ) : null}
        {!compact && article.article_tags?.length ? (
          <div className="flex flex-wrap gap-1.5">
            {article.article_tags.map(({ tag_id, tags: tag }) =>
              tag ? (
                <span
                  className="rounded-full border border-border px-2.5 py-0.5 text-xs text-text-muted"
                  key={tag_id}
                >
                  #{tag.name}
                </span>
              ) : null
            )}
          </div>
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
            href={`/artikel/${article.slug}`}
          >
            Baca artikel <ArrowRight aria-hidden="true" size={compact ? 14 : 15} />
          </Link>
        </div>
      </div>
    </article>
  )
}
