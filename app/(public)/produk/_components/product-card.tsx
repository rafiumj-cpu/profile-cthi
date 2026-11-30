import Image from "next/image"
import Link from "next/link"
import { Images, ShoppingCart, Sprout } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { parseProductImages } from "@/lib/product-images"
import type { PublicProduct } from "@/lib/products"

import { ProductWishlistButton } from "./product-wishlist-button"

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
  const images = parseProductImages(product.image_url)
  const primaryImage = images[0] ?? null
  const detailHref = `/produk/${encodeURIComponent(product.slug)}`

  return (
    <Card className="group relative flex h-full flex-col justify-between rounded-[22px] border border-border bg-surface py-6 ring-0 transition duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover">
      {images.length > 1 ? (
        <Badge className="absolute top-5 left-5 z-10 h-6 gap-1 rounded-md border border-border bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary-soft-foreground">
          <Images aria-hidden="true" className="size-3" />
          {images.length} Foto
        </Badge>
      ) : null}

      <CardContent className="px-6 pt-2">
        <Link
          aria-label={`Lihat ${product.name}`}
          className="relative mx-auto block aspect-square w-48 overflow-hidden rounded-2xl bg-surface-subtle sm:w-52"
          href={detailHref}
        >
          {primaryImage ? (
            <Image
              alt={product.name}
              className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              fill
              sizes="(max-width: 640px) 192px, 208px"
              src={primaryImage}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary-soft to-hero-sky-top p-6 text-center text-primary-soft-foreground">
              <Sprout aria-hidden="true" size={32} />
              <span className="line-clamp-2 text-sm font-semibold">
                {product.name}
              </span>
            </div>
          )}
        </Link>
      </CardContent>

      <CardContent className="flex flex-1 flex-col justify-between gap-4 px-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <Link href={detailHref}>
            <h2 className="text-xl leading-snug font-semibold tracking-tight text-text transition-colors group-hover:text-primary">
              {product.name}
            </h2>
          </Link>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge className="rounded-sm bg-primary-soft text-primary-soft-foreground">
              Produk CTHI
            </Badge>
            <Badge className="rounded-sm bg-primary-soft text-primary-soft-foreground">
              Hortikultura
            </Badge>
          </div>
          {product.summary ? (
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-text-muted">
              {product.summary}
            </p>
          ) : null}
        </div>

        <div className="mt-auto space-y-4">
          <Separator />

          <div className="flex items-center justify-between gap-2">
            <span className="text-xl font-semibold text-text sm:text-2xl">
              {formatProductPrice(product.price)}
            </span>

            <div className="flex items-center gap-1">
              <ProductWishlistButton productName={product.name} />
              <Button
                aria-label={`Detail ${product.name}`}
                className="size-9 text-text-muted hover:text-primary"
                nativeButton={false}
                render={<Link href={detailHref} />}
                size="icon"
                variant="ghost"
              >
                <ShoppingCart aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
