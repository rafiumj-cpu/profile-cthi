import Image from "next/image"
import Link from "next/link"

import type { PublicArticle } from "@/lib/articles"

export function PublicArticleCard({ article }: { article: PublicArticle }) {
  return (
    <article className="overflow-hidden rounded-xl border bg-card">
      <Link
        aria-label={`Baca ${article.title}`}
        className="block"
        href={`/artikel/${article.slug}`}
      >
        <div className="relative aspect-[16/9] bg-muted">
          {article.cover_url ? (
            <Image
              alt=""
              className="object-cover"
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              src={article.cover_url}
            />
          ) : (
            <div className="flex h-full items-center justify-center font-heading text-muted-foreground">
              CompCTHI
            </div>
          )}
        </div>
      </Link>
      <div className="space-y-3 p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {article.categories?.name ? (
            <span className="rounded-full bg-muted px-2.5 py-1">
              {article.categories.name}
            </span>
          ) : null}
          {article.published_at ? (
            <time dateTime={article.published_at}>
              {new Date(article.published_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </time>
          ) : null}
        </div>
        <h2 className="font-heading text-xl font-semibold leading-snug">
          <Link
            className="hover:text-primary"
            href={`/artikel/${article.slug}`}
          >
            {article.title}
          </Link>
        </h2>
        {article.excerpt ? (
          <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
            {article.excerpt}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2 pt-1">
          {article.article_tags?.map(({ tag_id, tags: tag }) =>
            tag ? (
              <span
                className="text-xs text-muted-foreground"
                key={tag_id}
              >
                #{tag.name}
              </span>
            ) : null
          )}
        </div>
      </div>
    </article>
  )
}
