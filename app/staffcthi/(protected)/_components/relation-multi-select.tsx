"use client"

import Link from "next/link"
import { useState } from "react"
import { Check, Search } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"

export type RelationOption = {
  id: string
  label: string
}

export function RelationMultiSelect({
  items,
  selectedIds,
  onToggle,
  onClear,
  searchPlaceholder,
  emptyPrefix,
  emptyLinkLabel,
  emptyHref,
  maxHeightClass = "max-h-64",
}: {
  items: RelationOption[]
  selectedIds: Set<string>
  onToggle: (id: string) => void
  onClear?: () => void
  searchPlaceholder: string
  emptyPrefix: string
  emptyLinkLabel: string
  emptyHref: string
  maxHeightClass?: string
}) {
  const [query, setQuery] = useState("")
  const trimmed = query.trim().toLowerCase()
  const filteredItems = trimmed
    ? items.filter((item) => item.label.toLowerCase().includes(trimmed))
    : items

  if (!items.length) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-muted/20 p-3 text-xs text-muted-foreground">
        {emptyPrefix}{" "}
        <Link className="font-medium text-primary underline" href={emptyHref}>
          {emptyLinkLabel}
        </Link>
        .
      </div>
    )
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <Badge
          className="text-[11px]"
          variant={selectedIds.size > 0 ? "default" : "secondary"}
        >
          {selectedIds.size} dipilih
        </Badge>
        {selectedIds.size > 0 && onClear ? (
          <button
            className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            onClick={onClear}
            type="button"
          >
            Reset pilihan
          </button>
        ) : null}
      </div>

      {items.length > 4 ? (
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            aria-label={searchPlaceholder}
            className="h-8 pl-8 text-xs"
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder={searchPlaceholder}
            value={query}
          />
        </div>
      ) : null}

      {filteredItems.length ? (
        <div
          className={`flex flex-col gap-1.5 overflow-y-auto pr-0.5 ${maxHeightClass}`}
        >
          {filteredItems.map((item) => {
            const checked = selectedIds.has(item.id)
            return (
              <label
                className={`group flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2.5 text-xs leading-snug transition-all select-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring sm:text-[13px] ${
                  checked
                    ? "border-primary/45 bg-primary/5 text-foreground shadow-xs"
                    : "border-border bg-background/60 text-foreground/90 hover:border-primary/30 hover:bg-muted/40"
                }`}
                key={item.id}
              >
                <input
                  checked={checked}
                  className="sr-only"
                  onChange={() => onToggle(item.id)}
                  type="checkbox"
                />
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                    checked
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted-foreground/40 bg-background group-hover:border-primary/60"
                  }`}
                >
                  {checked ? <Check className="size-3 stroke-[2.75]" /> : null}
                </span>
                <span className="min-w-0 flex-1 font-medium">{item.label}</span>
              </label>
            )
          })}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border py-4 text-center text-xs text-muted-foreground">
          Tidak ada hasil untuk &ldquo;{query.trim()}&rdquo;.
        </p>
      )}
    </div>
  )
}
