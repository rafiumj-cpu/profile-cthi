import Image from "next/image"
import Link from "next/link"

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

export function PublicProductCard({ product }: { product: ProductCardValue }) {
  return (
    <article className="overflow-hidden rounded-xl border bg-card">
      <Link
        aria-label={`Lihat ${product.name}`}
        className="block"
        href={`/produk/${product.slug}`}
      >
        <div className="relative aspect-[4/3] bg-muted">
          {product.image_url ? (
            <Image
              alt=""
              className="object-cover"
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              src={product.image_url}
            />
          ) : (
            <div className="flex h-full items-center justify-center font-heading text-muted-foreground">
              {product.name}
            </div>
          )}
        </div>
      </Link>
      <div className="space-y-3 p-5">
        <h2 className="font-heading text-xl font-semibold leading-snug">
          <Link
            className="hover:text-primary"
            href={`/produk/${product.slug}`}
          >
            {product.name}
          </Link>
        </h2>
        {product.summary ? (
          <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
            {product.summary}
          </p>
        ) : null}
        <p className="font-semibold text-primary">
          {formatProductPrice(product.price)}
        </p>
      </div>
    </article>
  )
}
