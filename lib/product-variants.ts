import { z } from "zod"

export const MAX_PRODUCT_VARIANTS = 12

export const productVariantSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().trim().min(1, "Ukuran liter wajib diisi.").max(60),
  price: z.preprocess(
    (value) =>
      typeof value === "string" && /^\d+$/.test(value.trim())
        ? Number(value.trim())
        : value,
    z
      .number()
      .int("Harga variasi harus bilangan bulat.")
      .safe()
      .min(0, "Harga variasi minimal 0.")
      .max(99999999999999)
  ),
})

export const productVariantListSchema = z
  .array(productVariantSchema)
  .max(
    MAX_PRODUCT_VARIANTS,
    `Maksimal ${MAX_PRODUCT_VARIANTS} variasi ukuran untuk setiap produk.`
  )

export type ProductVariant = z.infer<typeof productVariantSchema>

export function parseProductVariants(value: unknown): ProductVariant[] {
  if (!Array.isArray(value)) return []
  const parsed = productVariantListSchema.safeParse(value)
  return parsed.success ? parsed.data : []
}

export function getLowestProductPrice(
  basePrice: number,
  variants: ProductVariant[]
) {
  if (!variants.length) return basePrice
  return Math.min(...variants.map((variant) => variant.price))
}
