import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BookOpen, Calendar } from "lucide-react"

import type { PublicArticle } from "@/lib/articles"

export function ArticleCard({ article }: { article: PublicArticle }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-border bg-surface transition duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover">
      <Link
        aria-label={`Baca ${article.title}`}
        className="block overflow-hidden"
        href={`/artikel/${article.slug}`}
      >
        <div className="relative aspect-[16/9] overflow-hidden bg-surface-subtle">
          {article.cover_url ? (
            <Image
              alt=""
              className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              src={article.cover_url}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-tone-sand p-6 text-center text-tone-foreground">
              <BookOpen aria-hidden="true" size={26} />
              <span className="text-xs font-semibold tracking-wide uppercase">
                Wawasan CTHI
              </span>
            </div>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
          {article.categories?.name ? (
            <span className="rounded-full bg-primary-soft px-3 py-1 font-semibold text-primary-soft-foreground">
              {article.categories.name}
            </span>
          ) : null}
          {article.published_at ? (
            <time
              className="inline-flex items-center gap-1"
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
        <h2 className="text-lg leading-snug font-semibold tracking-tight text-text transition-colors group-hover:text-primary sm:text-xl">
          <Link href={`/artikel/${article.slug}`}>{article.title}</Link>
        </h2>
        {article.excerpt ? (
          <p className="line-clamp-3 text-sm leading-relaxed text-text-muted">
            {article.excerpt}
          </p>
        ) : null}
        {article.article_tags?.length ? (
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
        <div className="mt-auto border-t border-border/80 pt-3.5">
          <Link
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-all group-hover:gap-2.5"
            href={`/artikel/${article.slug}`}
          >
            Baca artikel <ArrowRight aria-hidden="true" size={15} />
          </Link>
        </div>
      </div>
    </article>
  )
}
