import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BookOpen, Calendar } from "lucide-react"

import type { PublicArticle } from "@/lib/articles"

export function ArticleCard({ article }: { article: PublicArticle }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#e3e8e2] bg-white transition duration-200 hover:-translate-y-1 hover:border-[#0a5a1a]/30 hover:shadow-[0_18px_40px_rgb(15_61_46/10%)] dark:border-[#222c25] dark:bg-[#141b16] dark:hover:border-[#98cf93]/35">
      <Link
        aria-label={`Baca ${article.title}`}
        className="block overflow-hidden"
        href={`/artikel/${article.slug}`}
      >
        <div className="relative aspect-[16/9] overflow-hidden bg-[#f6f8f5] dark:bg-[#1a241d]">
          {article.cover_url ? (
            <Image
              alt=""
              className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              src={article.cover_url}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#e8e6d2] to-[#d9d5b8] p-6 text-center text-[#04430f] dark:from-[#1d2118] dark:to-[#161a12] dark:text-[#98cf93]">
              <BookOpen aria-hidden="true" size={26} />
              <span className="text-xs font-semibold tracking-wide uppercase">
                Wawasan CTHI
              </span>
            </div>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5d6b62] dark:text-[#9aa89f]">
          {article.categories?.name ? (
            <span className="rounded-full bg-[#dff4dc] px-3 py-1 font-semibold text-[#06260c] dark:bg-[#17301a] dark:text-[#98cf93]">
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
        <h2 className="text-lg leading-snug font-semibold tracking-tight text-[#14201a] transition-colors group-hover:text-[#0a5a1a] sm:text-xl dark:text-[#e9f0ea] dark:group-hover:text-[#98cf93]">
          <Link href={`/artikel/${article.slug}`}>{article.title}</Link>
        </h2>
        {article.excerpt ? (
          <p className="line-clamp-3 text-sm leading-relaxed text-[#5d6b62] dark:text-[#9aa89f]">
            {article.excerpt}
          </p>
        ) : null}
        {article.article_tags?.length ? (
          <div className="flex flex-wrap gap-1.5">
            {article.article_tags.map(({ tag_id, tags: tag }) =>
              tag ? (
                <span
                  className="rounded-full border border-[#e3e8e2] px-2.5 py-0.5 text-xs text-[#5d6b62] dark:border-[#222c25] dark:text-[#9aa89f]"
                  key={tag_id}
                >
                  #{tag.name}
                </span>
              ) : null
            )}
          </div>
        ) : null}
        <div className="mt-auto border-t border-[#e3e8e2]/80 pt-3.5 dark:border-[#222c25]">
          <Link
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0a5a1a] transition-all group-hover:gap-2.5 dark:text-[#98cf93]"
            href={`/artikel/${article.slug}`}
          >
            Baca artikel <ArrowRight aria-hidden="true" size={15} />
          </Link>
        </div>
      </div>
    </article>
  )
}
