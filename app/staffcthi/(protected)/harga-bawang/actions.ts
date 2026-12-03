"use server"

import { revalidatePath, updateTag } from "next/cache"
import { z } from "zod"

import {
  onionPriceItemsSchema,
  type OnionPriceHistoryPoint,
  type OnionPriceItem,
} from "@/lib/onion-prices"
import { requireStaff } from "@/lib/auth"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export type OnionPriceActionState = {
  message?: string
  success?: boolean
}

const submittedItemSchema = z.object({
  id: z.uuid(),
  name: z
    .string()
    .trim()
    .min(1, "Nama jenis bawang tidak boleh kosong.")
    .max(120),
  priceRange: z
    .string()
    .trim()
    .regex(
      /^\d{1,3}(?:\.?\d{3})*\s*-\s*\d{1,3}(?:\.?\d{3})*$/,
      "Masukkan rentang harga, contoh 23000-25000."
    )
    .transform((value) => {
      const [minimum, maximum] = value.split("-")
      return {
        minimum: Number(minimum.replace(/\./g, "").trim()),
        maximum: Number(maximum.replace(/\./g, "").trim()),
      }
    })
    .refine(
      ({ minimum, maximum }) =>
        minimum >= 1 && maximum <= 1_000_000_000 && minimum <= maximum,
      "Harga minimum harus lebih dari 0 dan tidak boleh melebihi harga maksimum."
    ),
})

const submissionSchema = z
  .object({
    publishedDate: z.iso.date(),
    sourceLocation: z.preprocess(
      (value) => (typeof value === "string" && !value.trim() ? null : value),
      z
        .string()
        .trim()
        .max(200, "Lokasi sumber maksimal 200 karakter.")
        .nullable()
    ),
    items: z.array(submittedItemSchema).max(100),
  })
  .superRefine(({ items }, context) => {
    const ids = new Set<string>()
    const names = new Set<string>()

    items.forEach((item, index) => {
      const normalizedName = item.name.toLocaleLowerCase("id-ID")
      if (ids.has(item.id)) {
        context.addIssue({
          code: "custom",
          message: "Terdapat jenis bawang yang terduplikasi.",
          path: ["items", index, "id"],
        })
      }
      if (names.has(normalizedName)) {
        context.addIssue({
          code: "custom",
          message: "Nama jenis bawang harus unik.",
          path: ["items", index, "name"],
        })
      }
      ids.add(item.id)
      names.add(normalizedName)
    })
  })

export async function publishDailyOnionPrices(
  _previousState: OnionPriceActionState,
  formData: FormData
): Promise<OnionPriceActionState> {
  await requireStaff()

  const rawItems = formData.get("items")
  let items: unknown
  if (typeof rawItems !== "string") {
    return { message: "Daftar harga tidak valid." }
  }
  try {
    items = JSON.parse(rawItems)
  } catch {
    return { message: "Daftar harga tidak dapat dibaca." }
  }

  const parsed = submissionSchema.safeParse({
    publishedDate: formData.get("publishedDate"),
    sourceLocation: formData.get("sourceLocation"),
    items,
  })
  if (!parsed.success) {
    return {
      message: parsed.error.issues[0]?.message ?? "Periksa kembali data harga.",
    }
  }

  const supabase = await createSupabaseServerClient()
  const { data: currentBoard, error: readError } = await supabase
    .from("daily_onion_prices")
    .select("published_date,items")
    .eq("id", 1)
    .maybeSingle()

  if (readError) {
    console.error("Failed to read current daily onion prices", readError)
    return { message: "Harga saat ini tidak dapat dibaca. Coba lagi." }
  }

  const currentItemsResult = onionPriceItemsSchema.safeParse(
    currentBoard?.items ?? []
  )
  if (!currentItemsResult.success) {
    console.error(
      "Current daily onion prices have an invalid shape",
      currentItemsResult.error
    )
    return {
      message: "Data harga saat ini tidak valid dan tidak dapat diubah.",
    }
  }

  const isNewerDate =
    currentBoard?.published_date !== null &&
    currentBoard?.published_date !== undefined &&
    parsed.data.publishedDate > currentBoard.published_date

  const previousById = new Map(
    currentItemsResult.data.map((item) => [item.id, item])
  )
  const itemsToPublish: OnionPriceItem[] = parsed.data.items.map((item) => {
    const previousItem = previousById.get(item.id)
    const historyMap = new Map<string, OnionPriceHistoryPoint>()

    if (previousItem?.history?.length) {
      previousItem.history.forEach((point) => {
        historyMap.set(point.date, point)
      })
    } else if (previousItem && currentBoard?.published_date) {
      historyMap.set(currentBoard.published_date, {
        date: currentBoard.published_date,
        priceMin: previousItem.priceMin,
        priceMax: previousItem.priceMax,
      })
    }

    historyMap.set(parsed.data.publishedDate, {
      date: parsed.data.publishedDate,
      priceMin: item.priceRange.minimum,
      priceMax: item.priceRange.maximum,
    })

    const nextHistory = Array.from(historyMap.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-30)

    return {
      id: item.id,
      name: item.name,
      priceMin: item.priceRange.minimum,
      priceMax: item.priceRange.maximum,
      previousPriceMin: previousItem
        ? isNewerDate
          ? previousItem.priceMin
          : previousItem.previousPriceMin
        : null,
      previousPriceMax: previousItem
        ? isNewerDate
          ? previousItem.priceMax
          : previousItem.previousPriceMax
        : null,
      history: nextHistory,
    }
  })

  const { error: saveError } = await supabase.from("daily_onion_prices").upsert(
    {
      id: 1,
      published_date: parsed.data.publishedDate,
      source_location: parsed.data.sourceLocation,
      items: itemsToPublish,
    },
    { onConflict: "id" }
  )

  if (saveError) {
    console.error("Failed to publish daily onion prices", saveError)
    return { message: "Harga bawang tidak dapat diterbitkan. Coba lagi." }
  }

  updateTag("daily-onion-prices")
  revalidatePath("/")
  revalidatePath("/staffcthi/harga-bawang")
  return { success: true, message: "Harga bawang berhasil diterbitkan." }
}
