"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  MAX_PRODUCT_VARIANTS,
  type ProductVariant,
} from "@/lib/product-variants"

const PRESET_VOLUMES = ["250 ml", "500 ml", "1 Liter", "5 Liter"]

type VariantDraft = {
  id: string
  label: string
  priceText: string
}

export function ProductVariantManager({
  initialVariants,
}: {
  initialVariants: ProductVariant[]
}) {
  const [variants, setVariants] = useState<VariantDraft[]>(() =>
    initialVariants.map((variant) => ({
      id: variant.id,
      label: variant.label,
      priceText: String(variant.price),
    }))
  )

  function addVariant(presetLabel = "") {
    if (variants.length >= MAX_PRODUCT_VARIANTS) return
    setVariants((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        label: presetLabel,
        priceText: "",
      },
    ])
  }

  function updateVariant(
    id: string,
    patch: Partial<Pick<VariantDraft, "label" | "priceText">>
  ) {
    setVariants((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item))
    )
  }

  function removeVariant(id: string) {
    setVariants((current) => current.filter((item) => item.id !== id))
  }

  const serializedVariants = JSON.stringify(
    variants.map((variant) => ({
      id: variant.id,
      label: variant.label.trim(),
      price: variant.priceText ? Number.parseInt(variant.priceText, 10) : 0,
    }))
  )

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4">
      <input name="variants" type="hidden" value={serializedVariants} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <p className="text-sm font-medium">Variasi Ukuran / Liter</p>
          <p className="text-xs text-muted-foreground">
            Tambahkan pilihan kemasan (mis. 250 ml, 500 ml, 1 Liter, 5 Liter)
            dengan harga masing-masing.
          </p>
        </div>
        <Button
          disabled={variants.length >= MAX_PRODUCT_VARIANTS}
          onClick={() => addVariant()}
          size="sm"
          type="button"
          variant="outline"
        >
          <Plus aria-hidden="true" className="size-4" />
          Tambah variasi
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-muted-foreground">Preset cepat:</span>
        {PRESET_VOLUMES.map((preset) => {
          const exists = variants.some(
            (v) => v.label.trim().toLowerCase() === preset.toLowerCase()
          )
          return (
            <button
              className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-xs font-medium text-foreground transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-45"
              disabled={exists || variants.length >= MAX_PRODUCT_VARIANTS}
              key={preset}
              onClick={() => addVariant(preset)}
              type="button"
            >
              + {preset}
            </button>
          )
        })}
      </div>

      {variants.length ? (
        <div className="space-y-2.5">
          {variants.map((variant, index) => (
            <div
              className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-muted/20 p-2.5 sm:grid-cols-[1fr_11rem_auto] sm:items-center"
              key={variant.id}
            >
              <Input
                aria-label={`Ukuran variasi ${index + 1}`}
                maxLength={60}
                onChange={(event) =>
                  updateVariant(variant.id, { label: event.target.value })
                }
                placeholder="Contoh: 1 Liter"
                required
                value={variant.label}
              />
              <Input
                aria-label={`Harga variasi ${index + 1} dalam Rupiah`}
                inputMode="numeric"
                maxLength={14}
                onChange={(event) =>
                  updateVariant(variant.id, {
                    priceText: event.target.value.replace(/\D/g, ""),
                  })
                }
                placeholder="Harga (Rp)"
                required
                type="text"
                value={variant.priceText}
              />
              <Button
                aria-label={`Hapus variasi ${index + 1}`}
                onClick={() => removeVariant(variant.id)}
                size="icon-sm"
                type="button"
                variant="ghost"
              >
                <Trash2
                  aria-hidden="true"
                  className="size-4 text-destructive"
                />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
          Belum ada variasi liter. Produk akan menggunakan harga dasar.
        </p>
      )}
    </div>
  )
}
