import Image from "next/image"
import Link from "next/link"
import { Clock, Images, ShoppingCart, Sprout } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { parseProductImages } from "@/lib/product-images"
import {
  getLowestProductPrice,
  parseProductVariants,
} from "@/lib/product-variants"
import type { PublicProduct } from "@/lib/products"

import { ProductWishlistButton } from "./product-wishlist-button"

export type ProductCardValue = Pick<
  PublicProduct,
  "id" | "name" | "slug" | "summary" | "image_url" | "price" | "variants"
> & {
  is_pinned?: boolean
  is_preorder?: boolean
  preorder_days?: number | null
}

export function formatProductPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price)
}

export function ProductCard({
  product,
  compact = false,
  headingLevel = "h2",
}: {
  product: ProductCardValue
  compact?: boolean
  headingLevel?: "h2" | "h3"
}) {
  const HeadingTag = headingLevel
  const images = parseProductImages(product.image_url)
  const primaryImage = images[0] ?? null
  const variants = parseProductVariants(product.variants)
  const displayPrice = getLowestProductPrice(product.price, variants)
  const hasMultipleVariantPrices =
    variants.length > 1 &&
    new Set(variants.map((variant) => variant.price)).size > 1
  const detailHref = `/produk/${encodeURIComponent(product.slug)}`

  return (
    <Card
      className={`group relative flex h-full flex-col justify-between border border-border bg-surface ring-0 transition duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover ${
        compact
          ? "gap-3 rounded-2xl py-3 sm:gap-4 sm:rounded-[22px] sm:py-4"
          : "rounded-[22px] py-6"
      }`}
    >
      {images.length > 1 ? (
        <Badge
          className={`absolute z-10 gap-1 rounded-md border border-border bg-primary-soft font-medium text-primary-soft-foreground ${
            compact
              ? "top-2.5 left-2.5 h-5 px-2 py-0.5 text-[10px] sm:top-4 sm:left-4 sm:h-6 sm:px-2.5 sm:text-xs"
              : "top-5 left-5 h-6 px-2.5 py-1 text-xs"
          }`}
        >
          <Images aria-hidden="true" className="size-3" />
          {images.length} Foto
        </Badge>
      ) : null}

      <CardContent className={compact ? "px-3 pt-1 sm:px-5" : "px-6 pt-2"}>
        <Link
          aria-label={`Lihat ${product.name}`}
          className={`relative mx-auto block overflow-hidden bg-surface-subtle ${
            compact
              ? "aspect-[4/3] w-full rounded-xl sm:rounded-2xl"
              : "aspect-square w-48 rounded-2xl sm:w-52"
          }`}
          href={detailHref}
        >
          {primaryImage ? (
            <Image
              alt={product.name}
              className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              fill
              sizes={
                compact
                  ? "(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                  : "(max-width: 640px) 192px, 208px"
              }
              src={primaryImage}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary-soft to-hero-sky-top p-4 text-center text-primary-soft-foreground sm:p-6">
              <Sprout aria-hidden="true" size={compact ? 24 : 32} />
              <span className="line-clamp-2 text-xs font-semibold sm:text-sm">
                {product.name}
              </span>
            </div>
          )}
        </Link>
      </CardContent>

      <CardContent
        className={`flex flex-1 flex-col justify-between ${
          compact ? "gap-2.5 px-3 sm:gap-3.5 sm:px-5" : "gap-4 px-6"
        }`}
      >
        <div
          className={`flex flex-col ${
            compact ? "items-start gap-1.5 text-left" : "items-center gap-2 text-center"
          }`}
        >
          <div
            className={`flex flex-wrap items-center gap-1.5 ${
              compact ? "justify-start" : "order-2 justify-center gap-2"
            }`}
          >
            {product.is_preorder ? (
              <Badge
                className={`gap-1 rounded-sm bg-primary text-primary-foreground ${
                  compact ? "px-2 py-0.5 text-[10px] sm:text-xs" : ""
                }`}
              >
                <Clock aria-hidden="true" className="size-3" />
                {product.preorder_days
                  ? `Pre-Order ${product.preorder_days} Hari`
                  : "Pre-Order"}
              </Badge>
            ) : (
              <Badge
                className={`rounded-sm bg-primary-soft text-primary-soft-foreground ${
                  compact ? "px-2 py-0.5 text-[10px] sm:text-xs" : ""
                }`}
              >
                Produk CTHI
              </Badge>
            )}
            {variants.length > 0 ? (
              <Badge
                className={`rounded-sm bg-primary-soft text-primary-soft-foreground ${
                  compact ? "px-2 py-0.5 text-[10px] sm:text-xs" : ""
                }`}
              >
                {variants.length} Ukuran
              </Badge>
            ) : !compact ? (
              <Badge className="rounded-sm bg-primary-soft text-primary-soft-foreground">
                Hortikultura
              </Badge>
            ) : null}
          </div>

          <Link className={compact ? "w-full" : "order-1"} href={detailHref}>
            <HeadingTag
              className={`leading-snug font-semibold tracking-tight text-text transition-colors group-hover:text-primary ${
                compact
                  ? "line-clamp-2 text-sm sm:text-base lg:text-lg"
                  : "text-xl"
              }`}
            >
              {product.name}
            </HeadingTag>
          </Link>

          {product.summary ? (
            <p
              className={`line-clamp-2 leading-relaxed text-text-muted ${
                compact ? "text-xs sm:text-sm" : "order-3 mt-1 text-sm"
              }`}
            >
              {product.summary}
            </p>
          ) : null}
        </div>

        <div className={compact ? "mt-auto space-y-2.5 sm:space-y-3" : "mt-auto space-y-4"}>
          <Separator />

          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              {hasMultipleVariantPrices ? (
                <span className="block text-[10px] font-medium text-text-muted sm:text-[11px]">
                  Mulai dari
                </span>
              ) : null}
              <span
                className={`font-semibold text-text ${
                  compact ? "text-sm sm:text-base lg:text-lg" : "text-xl sm:text-2xl"
                }`}
              >
                {formatProductPrice(displayPrice)}
              </span>
            </div>

            <div className="flex items-center gap-0.5 sm:gap-1">
              <ProductWishlistButton productName={product.name} />
              <Button
                aria-label={`Detail ${product.name}`}
                className={`text-text-muted hover:text-primary ${
                  compact ? "size-8 sm:size-9" : "size-9"
                }`}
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
