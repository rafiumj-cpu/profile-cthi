import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Sprout } from "lucide-react"

import type { PublicProduct } from "@/lib/products"

export type ProductCardValue = Pick<
  PublicProduct,
  "id" | "name" | "slug" | "summary" | "image_url" | "price"
>

export function formatProductPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price)
}

export function ProductCard({ product }: { product: ProductCardValue }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#e3e8e2] bg-white transition duration-200 hover:-translate-y-1 hover:border-[#0a5a1a]/30 hover:shadow-[0_18px_40px_rgb(15_61_46/10%)] dark:border-[#222c25] dark:bg-[#141b16] dark:hover:border-[#98cf93]/35">
      <Link
        aria-label={`Lihat ${product.name}`}
        className="block overflow-hidden"
        href={`/produk/${product.slug}`}
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-[#f6f8f5] dark:bg-[#1a241d]">
          {product.image_url ? (
            <Image
              alt=""
              className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              src={product.image_url}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#dff4dc] to-[#b8e2b3] p-6 text-center text-[#04430f] dark:from-[#17301a] dark:to-[#0f2112] dark:text-[#98cf93]">
              <Sprout aria-hidden="true" size={28} />
              <span className="line-clamp-2 text-sm font-semibold">
                {product.name}
              </span>
            </div>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <h2 className="text-lg leading-snug font-semibold tracking-tight text-[#14201a] transition-colors group-hover:text-[#0a5a1a] sm:text-xl dark:text-[#e9f0ea] dark:group-hover:text-[#98cf93]">
          <Link href={`/produk/${product.slug}`}>{product.name}</Link>
        </h2>
        {product.summary ? (
          <p className="line-clamp-3 text-sm leading-relaxed text-[#5d6b62] dark:text-[#9aa89f]">
            {product.summary}
          </p>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#e3e8e2]/80 pt-4 dark:border-[#222c25]">
          <p className="text-base font-bold text-[#0a5a1a] sm:text-lg dark:text-[#98cf93]">
            {formatProductPrice(product.price)}
          </p>
          <Link
            aria-label={`Detail ${product.name}`}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#dff4dc] text-[#06260c] transition group-hover:bg-[#0f3d2e] group-hover:text-white dark:bg-[#17301a] dark:text-[#98cf93] dark:group-hover:bg-[#98cf93] dark:group-hover:text-[#06260c]"
            href={`/produk/${product.slug}`}
          >
            <ArrowUpRight aria-hidden="true" size={17} />
          </Link>
        </div>
      </div>
    </article>
  )
}
