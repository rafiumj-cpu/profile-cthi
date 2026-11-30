import "server-only"

import { z } from "zod"

import { fetchPublicTable } from "@/lib/supabase/public-rest"

export const onionPriceHistoryPointSchema = z
  .object({
    date: z.iso.date(),
    priceMin: z.number().int().min(1).max(1_000_000_000),
    priceMax: z.number().int().min(1).max(1_000_000_000),
  })
  .superRefine((point, context) => {
    if (point.priceMin > point.priceMax) {
      context.addIssue({
        code: "custom",
        message: "Harga minimum riwayat tidak boleh melebihi harga maksimum.",
        path: ["priceMax"],
      })
    }
  })

export const onionPriceItemSchema = z
  .object({
    id: z.uuid(),
    name: z.string().min(1).max(120),
    priceMin: z.number().int().min(1).max(1_000_000_000),
    priceMax: z.number().int().min(1).max(1_000_000_000),
    previousPriceMin: z.number().int().min(0).nullable(),
    previousPriceMax: z.number().int().min(0).nullable(),
    history: z.array(onionPriceHistoryPointSchema).max(60).optional(),
  })
  .superRefine((item, context) => {
    if (item.priceMin > item.priceMax) {
      context.addIssue({
        code: "custom",
        message: "Harga minimum tidak boleh melebihi harga maksimum.",
        path: ["priceMax"],
      })
    }

    if ((item.previousPriceMin === null) !== (item.previousPriceMax === null)) {
      context.addIssue({
        code: "custom",
        message: "Rentang harga sebelumnya tidak lengkap.",
        path: ["previousPriceMax"],
      })
    } else if (
      item.previousPriceMin !== null &&
      item.previousPriceMax !== null &&
      item.previousPriceMin > item.previousPriceMax
    ) {
      context.addIssue({
        code: "custom",
        message: "Harga sebelumnya tidak valid.",
        path: ["previousPriceMax"],
      })
    }
  })

export const onionPriceItemsSchema = z.array(onionPriceItemSchema).max(100)

export const onionPriceBoardSchema = z.object({
  published_date: z.iso.date().nullable(),
  source_location: z.string().max(200).nullable(),
  items: onionPriceItemsSchema,
  updated_at: z.string(),
})

export type OnionPriceHistoryPoint = z.infer<
  typeof onionPriceHistoryPointSchema
>
export type OnionPriceItem = z.infer<typeof onionPriceItemSchema>
export type OnionPriceBoard = z.infer<typeof onionPriceBoardSchema>

export async function getPublicOnionPriceBoard(): Promise<OnionPriceBoard> {
  const query = new URLSearchParams({
    select: "published_date,source_location,items,updated_at",
    id: "eq.1",
    limit: "1",
  })
  const { data } = await fetchPublicTable(
    "daily_onion_prices",
    query,
    onionPriceBoardSchema,
    "daily-onion-prices",
    {
      errorMessage: "Harga bawang merah tidak dapat dimuat.",
      onError: (status, body) => {
        if (status === 404 && body.includes('"PGRST205"')) {
          console.error(
            "Daily onion prices schema is missing from the Supabase API. Apply the daily onion prices migration and reload the schema cache.",
            body
          )
          throw new Error(
            "Tabel harga bawang belum tersedia di Supabase. Terapkan migrasi harga bawang, lalu muat ulang schema cache API."
          )
        }
      },
    }
  )

  return (
    data[0] ?? {
      published_date: null,
      source_location: null,
      items: [],
      updated_at: "",
    }
  )
}
