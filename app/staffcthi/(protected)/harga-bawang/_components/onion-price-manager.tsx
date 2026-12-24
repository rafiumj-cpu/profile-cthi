"use client"

import { useActionState, useState } from "react"
import {
  ChevronDown,
  ChevronUp,
  Keyboard,
  ListFilter,
  Plus,
  Trash2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { OnionPriceBoard } from "@/lib/onion-prices"

import { publishDailyOnionPrices, type OnionPriceActionState } from "../actions"

const PRICE_MIN_OPTION = 10_000
const PRICE_MAX_OPTION = 100_000
const PRICE_STEP_OPTION = 1_000

const PRESET_PRICES = Array.from(
  { length: (PRICE_MAX_OPTION - PRICE_MIN_OPTION) / PRICE_STEP_OPTION + 1 },
  (_, index) => PRICE_MIN_OPTION + index * PRICE_STEP_OPTION
)

type EditablePrice = {
  id: string
  name: string
  priceMin: string
  priceMax: string
  manualMode: boolean
  manualRange: string
}

function formatRupiah(value: number) {
  return `Rp ${new Intl.NumberFormat("id-ID").format(value)}`
}

function formatPriceRange(minimum: number | null, maximum: number | null) {
  if (minimum === null || maximum === null) return "—"
  const format = (value: number) => new Intl.NumberFormat("id-ID").format(value)
  return `Rp ${format(minimum)}–${format(maximum)}`
}

function isPresetPrice(value: number) {
  return (
    value >= PRICE_MIN_OPTION &&
    value <= PRICE_MAX_OPTION &&
    value % PRICE_STEP_OPTION === 0
  )
}

function parseManualRange(range: string): {
  minimum: number
  maximum: number
} | null {
  const match = /^(\d{1,3}(?:\.?\d{3})*)\s*-\s*(\d{1,3}(?:\.?\d{3})*)$/.exec(
    range.trim()
  )
  if (!match) return null
  const minimum = Number(match[1]!.replace(/\./g, ""))
  const maximum = Number(match[2]!.replace(/\./g, ""))
  if (!Number.isSafeInteger(minimum) || !Number.isSafeInteger(maximum)) {
    return null
  }
  return { minimum, maximum }
}

export function OnionPriceManager({
  board,
  todayDate,
}: {
  board: OnionPriceBoard
  todayDate: string
}) {
  const [state, formAction, pending] = useActionState<
    OnionPriceActionState,
    FormData
  >(publishDailyOnionPrices, {})
  const [publishedDate, setPublishedDate] = useState(todayDate)
  const [sourceLocation, setSourceLocation] = useState(
    board.source_location ?? ""
  )
  const [rows, setRows] = useState<EditablePrice[]>(() =>
    board.items.map((item) => {
      const fitsPreset =
        isPresetPrice(item.priceMin) && isPresetPrice(item.priceMax)
      return {
        id: item.id,
        name: item.name,
        priceMin: fitsPreset ? String(item.priceMin) : "",
        priceMax: fitsPreset ? String(item.priceMax) : "",
        manualMode: !fitsPreset,
        manualRange: `${item.priceMin}-${item.priceMax}`,
      }
    })
  )

  function updateRow(index: number, patch: Partial<EditablePrice>) {
    setRows((current) =>
      current.map((row, rowIndex) =>
        rowIndex === index ? { ...row, ...patch } : row
      )
    )
  }

  function addRow() {
    setRows((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        name: "",
        priceMin: "",
        priceMax: "",
        manualMode: false,
        manualRange: "",
      },
    ])
  }

  function removeRow(index: number) {
    setRows((current) => current.filter((_, rowIndex) => rowIndex !== index))
  }

  function handleMinChange(index: number, nextMin: string) {
    const row = rows[index]
    if (!row) return
    const nextMinNum = nextMin ? Number(nextMin) : null
    const currentMaxNum = row.priceMax ? Number(row.priceMax) : null
    const nextMax =
      nextMinNum !== null &&
      (currentMaxNum === null || currentMaxNum < nextMinNum)
        ? nextMin
        : row.priceMax
    updateRow(index, { priceMin: nextMin, priceMax: nextMax })
  }

  function stepPrice(
    index: number,
    bound: "min" | "max",
    direction: -1 | 1
  ) {
    const row = rows[index]
    if (!row) return

    if (bound === "min") {
      const current = row.priceMin ? Number(row.priceMin) : null
      const next =
        current === null
          ? PRICE_MIN_OPTION
          : Math.min(
              PRICE_MAX_OPTION,
              Math.max(PRICE_MIN_OPTION, current + direction * PRICE_STEP_OPTION)
            )
      handleMinChange(index, String(next))
      return
    }

    const minBound = row.priceMin ? Number(row.priceMin) : PRICE_MIN_OPTION
    const current = row.priceMax ? Number(row.priceMax) : null
    const next =
      current === null
        ? minBound
        : Math.min(
            PRICE_MAX_OPTION,
            Math.max(minBound, current + direction * PRICE_STEP_OPTION)
          )
    updateRow(index, { priceMax: String(next) })
  }

  function toggleRowMode(index: number) {
    const row = rows[index]
    if (!row) return

    if (!row.manualMode) {
      const fallbackRange =
        row.priceMin && row.priceMax
          ? `${row.priceMin}-${row.priceMax}`
          : row.manualRange
      updateRow(index, {
        manualMode: true,
        manualRange: fallbackRange,
      })
      return
    }

    const parsed = parseManualRange(row.manualRange)
    if (
      parsed &&
      isPresetPrice(parsed.minimum) &&
      isPresetPrice(parsed.maximum) &&
      parsed.minimum <= parsed.maximum
    ) {
      updateRow(index, {
        manualMode: false,
        priceMin: String(parsed.minimum),
        priceMax: String(parsed.maximum),
      })
      return
    }

    updateRow(index, { manualMode: false })
  }

  const serializedItems = rows.map((row) => ({
    id: row.id,
    name: row.name,
    priceRange: row.manualMode
      ? row.manualRange
      : row.priceMin && row.priceMax
        ? `${row.priceMin}-${row.priceMax}`
        : "",
  }))

  return (
    <form action={formAction} className="space-y-5">
      <input
        name="items"
        type="hidden"
        value={JSON.stringify(serializedItems)}
      />
      <label className="grid max-w-xl gap-1.5 text-sm font-medium">
        Sumber lokasi harga
        <Input
          maxLength={200}
          name="sourceLocation"
          onChange={(event) => setSourceLocation(event.target.value)}
          placeholder="Contoh: Pasar Induk Kramat Jati, Jakarta"
          value={sourceLocation}
        />
      </label>
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1.5 text-sm font-medium">
          Tanggal harga
          <Input
            className="w-auto"
            name="publishedDate"
            onChange={(event) => setPublishedDate(event.target.value)}
            required
            type="date"
            value={publishedDate}
          />
        </label>
        <Button onClick={addRow} type="button" variant="outline">
          <Plus aria-hidden="true" />
          Tambah jenis
        </Button>
        <Button disabled={pending} type="submit">
          {pending ? "Menerbitkan..." : "Terbitkan harga"}
        </Button>
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[840px] text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="px-3 py-2.5 font-medium">Jenis bawang merah</th>
              <th className="px-3 py-2.5 font-medium">Rentang harga kemarin</th>
              <th className="px-3 py-2.5 font-medium">
                Rentang harga hari ini (Rp/kg)
              </th>
              <th className="px-3 py-2.5">
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((row, index) => {
                const oldPrice = board.items.find((item) => item.id === row.id)
                const minNumber = row.priceMin ? Number(row.priceMin) : null
                const maxNumber = row.priceMax ? Number(row.priceMax) : null
                const minFloor = minNumber ?? PRICE_MIN_OPTION
                const canStepMinUp =
                  minNumber === null || minNumber < PRICE_MAX_OPTION
                const canStepMinDown =
                  minNumber !== null && minNumber > PRICE_MIN_OPTION
                const canStepMaxUp =
                  maxNumber === null || maxNumber < PRICE_MAX_OPTION
                const canStepMaxDown =
                  maxNumber !== null && maxNumber > minFloor
                return (
                  <tr className="border-t" key={row.id}>
                    <td className="px-3 py-2">
                      <Input
                        aria-label={`Jenis bawang ${index + 1}`}
                        maxLength={120}
                        onChange={(event) =>
                          updateRow(index, { name: event.target.value })
                        }
                        placeholder="Contoh: Brebes"
                        value={row.name}
                      />
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                      {formatPriceRange(
                        oldPrice?.previousPriceMin ?? null,
                        oldPrice?.previousPriceMax ?? null
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {row.manualMode ? (
                          <Input
                            aria-label={`Rentang harga manual hari ini untuk ${row.name || `jenis ${index + 1}`}`}
                            className="min-w-44 flex-1"
                            inputMode="numeric"
                            onChange={(event) =>
                              updateRow(index, {
                                manualRange: event.target.value,
                              })
                            }
                            placeholder="Contoh: 23500-25000"
                            type="text"
                            value={row.manualRange}
                          />
                        ) : (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <div className="inline-flex h-9 items-center overflow-hidden rounded-md border border-input bg-background shadow-xs focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/50">
                              <select
                                aria-label={`Harga minimum untuk ${row.name || `jenis ${index + 1}`}`}
                                className="h-full bg-transparent px-2 text-sm focus:outline-none"
                                onChange={(event) =>
                                  handleMinChange(index, event.target.value)
                                }
                                value={row.priceMin}
                              >
                                <option value="">Harga min</option>
                                {PRESET_PRICES.map((price) => (
                                  <option key={price} value={String(price)}>
                                    {formatRupiah(price)}
                                  </option>
                                ))}
                              </select>
                              <button
                                aria-label={`Naikkan harga minimum ${row.name || `jenis ${index + 1}`} Rp 1.000`}
                                className="inline-flex h-full w-7 items-center justify-center border-l border-input text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
                                disabled={!canStepMinUp}
                                onClick={() => stepPrice(index, "min", 1)}
                                title="Naik +Rp 1.000"
                                type="button"
                              >
                                <ChevronUp className="size-3.5" />
                              </button>
                              <button
                                aria-label={`Turunkan harga minimum ${row.name || `jenis ${index + 1}`} Rp 1.000`}
                                className="inline-flex h-full w-7 items-center justify-center border-l border-input text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
                                disabled={!canStepMinDown}
                                onClick={() => stepPrice(index, "min", -1)}
                                title="Turun -Rp 1.000"
                                type="button"
                              >
                                <ChevronDown className="size-3.5" />
                              </button>
                            </div>
                            <span
                              aria-hidden="true"
                              className="text-muted-foreground"
                            >
                              –
                            </span>
                            <div className="inline-flex h-9 items-center overflow-hidden rounded-md border border-input bg-background shadow-xs focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/50">
                              <select
                                aria-label={`Harga maksimum untuk ${row.name || `jenis ${index + 1}`}`}
                                className="h-full bg-transparent px-2 text-sm focus:outline-none"
                                onChange={(event) =>
                                  updateRow(index, {
                                    priceMax: event.target.value,
                                  })
                                }
                                value={row.priceMax}
                              >
                                <option value="">Harga maks</option>
                                {PRESET_PRICES.filter(
                                  (price) =>
                                    minNumber === null || price >= minNumber
                                ).map((price) => (
                                  <option key={price} value={String(price)}>
                                    {formatRupiah(price)}
                                  </option>
                                ))}
                              </select>
                              <button
                                aria-label={`Naikkan harga maksimum ${row.name || `jenis ${index + 1}`} Rp 1.000`}
                                className="inline-flex h-full w-7 items-center justify-center border-l border-input text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
                                disabled={!canStepMaxUp}
                                onClick={() => stepPrice(index, "max", 1)}
                                title="Naik +Rp 1.000"
                                type="button"
                              >
                                <ChevronUp className="size-3.5" />
                              </button>
                              <button
                                aria-label={`Turunkan harga maksimum ${row.name || `jenis ${index + 1}`} Rp 1.000`}
                                className="inline-flex h-full w-7 items-center justify-center border-l border-input text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
                                disabled={!canStepMaxDown}
                                onClick={() => stepPrice(index, "max", -1)}
                                title="Turun -Rp 1.000"
                                type="button"
                              >
                                <ChevronDown className="size-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                        <Button
                          onClick={() => toggleRowMode(index)}
                          size="xs"
                          title={
                            row.manualMode
                              ? "Kembali pilih dari daftar Rp 10.000–Rp 100.000"
                              : "Ketik manual jika harga di luar daftar"
                          }
                          type="button"
                          variant="outline"
                        >
                          {row.manualMode ? (
                            <>
                              <ListFilter
                                aria-hidden="true"
                                className="size-3"
                              />
                              Pilih daftar
                            </>
                          ) : (
                            <>
                              <Keyboard
                                aria-hidden="true"
                                className="size-3"
                              />
                              Ketik manual
                            </>
                          )}
                        </Button>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-right">
                      <Button
                        aria-label={`Hapus ${row.name || `jenis ${index + 1}`}`}
                        onClick={() => removeRow(index)}
                        size="icon"
                        type="button"
                        variant="ghost"
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr className="border-t">
                <td
                  className="px-3 py-8 text-center text-muted-foreground"
                  colSpan={4}
                >
                  Belum ada jenis harga. Tambahkan jenis bawang untuk mulai
                  menerbitkan harga.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-sm text-muted-foreground">
        Pilih harga minimum dan maksimum dari daftar Rp 10.000–Rp 100.000
        (kelipatan Rp 1.000), gunakan tombol panah atas/bawah untuk mengubah per
        Rp 1.000 dengan klik, atau klik <strong>Ketik manual</strong> untuk
        mengisi angka khusus (misalnya 23500-25000). Saat tanggal harga lebih
        baru diterbitkan, rentang harga sebelumnya menjadi harga kemarin.
      </p>
      {state.message ? (
        <p
          aria-live="polite"
          className={
            state.success
              ? "text-sm font-medium text-primary"
              : "text-sm font-medium text-destructive"
          }
          role={state.success ? "status" : "alert"}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  )
}
