"use client"

import { useActionState, useState } from "react"
import { Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { OnionPriceBoard } from "@/lib/onion-prices"

import { publishDailyOnionPrices, type OnionPriceActionState } from "../actions"

type EditablePrice = {
  id: string
  name: string
  priceRange: string
}

function formatPriceRange(minimum: number | null, maximum: number | null) {
  if (minimum === null || maximum === null) return "—"
  const format = (value: number) => new Intl.NumberFormat("id-ID").format(value)
  return `Rp ${format(minimum)}–${format(maximum)}`
}

function getRangeInputValue(minimum: number, maximum: number) {
  return `${minimum}-${maximum}`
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
    board.items.map((item) => ({
      id: item.id,
      name: item.name,
      priceRange: getRangeInputValue(item.priceMin, item.priceMax),
    }))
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
        priceRange: "",
      },
    ])
  }

  function removeRow(index: number) {
    setRows((current) => current.filter((_, rowIndex) => rowIndex !== index))
  }

  return (
    <form action={formAction} className="space-y-5">
      <input name="items" type="hidden" value={JSON.stringify(rows)} />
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
        <table className="w-full min-w-[680px] text-sm">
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
                      <Input
                        aria-label={`Rentang harga hari ini untuk ${row.name || `jenis ${index + 1}`}`}
                        inputMode="numeric"
                        onChange={(event) =>
                          updateRow(index, {
                            priceRange: event.target.value,
                          })
                        }
                        placeholder="Contoh: 23000-25000"
                        type="text"
                        value={row.priceRange}
                      />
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
        Masukkan rentang harga dengan format minimum-maksimum, misalnya
        23000-25000. Saat tanggal harga lebih baru diterbitkan, rentang harga
        sebelumnya menjadi harga kemarin.
      </p>
      {state.message ? (
        <p
          aria-live="polite"
          className={
            state.success
              ? "text-sm font-medium text-green-700 dark:text-green-400"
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
