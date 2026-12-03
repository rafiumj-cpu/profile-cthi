"use client"

import { useState } from "react"
import { MessageCircle, ShoppingBag } from "lucide-react"

import { Separator } from "@/components/ui/separator"
import type { ProductVariant } from "@/lib/product-variants"
import { cn } from "@/lib/utils"

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price)
}

function buildWhatsAppHref(
  baseWhatsAppUrl: string | null,
  productName: string,
  selectedVariant: ProductVariant | null
) {
  if (!baseWhatsAppUrl) return null
  const text = selectedVariant
    ? `Halo CTHI, saya ingin bertanya tentang produk ${productName} (${selectedVariant.label} - ${formatPrice(selectedVariant.price)}).`
    : `Halo CTHI, saya ingin bertanya tentang produk ${productName}.`
  return `${baseWhatsAppUrl}?text=${encodeURIComponent(text)}`
}

export function ProductPriceBox({
  basePrice,
  variants,
  productName,
  orderUrl,
  baseWhatsAppUrl,
}: {
  basePrice: number
  variants: ProductVariant[]
  productName: string
  orderUrl: string | null
  baseWhatsAppUrl: string | null
}) {
  const [selectedId, setSelectedId] = useState<string>(variants[0]?.id ?? "")
  const selectedVariant =
    variants.find((variant) => variant.id === selectedId) ?? variants[0] ?? null
  const activePrice = selectedVariant ? selectedVariant.price : basePrice
  const whatsappUrl = buildWhatsAppHref(
    baseWhatsAppUrl,
    productName,
    selectedVariant
  )

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="block text-xs font-medium tracking-wider text-text-muted uppercase">
            Harga Produk
            {selectedVariant ? ` · ${selectedVariant.label}` : ""}
          </span>
          <p className="mt-1 text-2xl font-bold tracking-tight text-primary sm:text-[26px]">
            {formatPrice(activePrice)}
          </p>
        </div>
        <span className="rounded-full bg-surface-subtle px-3 py-1 text-xs font-medium text-text-muted">
          Produk Resmi CTHI
        </span>
      </div>

      {variants.length > 0 ? (
        <div className="mt-4 space-y-2">
          <span className="block text-xs font-medium text-text-muted">
            Pilih ukuran / kemasan:
          </span>
          <div className="flex flex-wrap gap-2">
            {variants.map((variant) => {
              const isSelected = selectedVariant?.id === variant.id
              return (
                <button
                  aria-pressed={isSelected}
                  className={cn(
                    "cursor-pointer rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition",
                    isSelected
                      ? "border-primary bg-primary-soft text-primary-soft-foreground ring-1 ring-primary/35"
                      : "border-border bg-surface-subtle text-text hover:border-primary/40 hover:text-primary"
                  )}
                  key={variant.id}
                  onClick={() => setSelectedId(variant.id)}
                  type="button"
                >
                  <span className="block">{variant.label}</span>
                  <span className="mt-0.5 block text-[11px] font-medium opacity-80">
                    {formatPrice(variant.price)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      ) : null}

      {orderUrl || whatsappUrl ? (
        <>
          <Separator className="my-4" />
          <div className="flex flex-wrap gap-2.5">
            {orderUrl ? (
              <a
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-primary-hover sm:flex-none"
                href={orderUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                <ShoppingBag aria-hidden="true" size={16} />
                Pesan produk
              </a>
            ) : null}
            {whatsappUrl ? (
              <a
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-primary/25 bg-primary-soft px-5 py-2.5 text-sm font-semibold text-primary-soft-foreground transition hover:-translate-y-0.5 hover:bg-primary-soft-hover sm:flex-none"
                href={whatsappUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                <MessageCircle aria-hidden="true" size={16} />
                Tanya via WhatsApp
              </a>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  )
}
