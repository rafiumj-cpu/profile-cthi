"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { Plus, Settings2, Trash2, X } from "lucide-react"

import {
  deleteTaxonomy,
  saveTaxonomy,
} from "@/app/staffcthi/(protected)/kategori/actions"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type CategoryOption = {
  id: string
  name: string
}

export function ArticleCategoryField({
  initialCategories,
  value,
  onChange,
}: {
  initialCategories: CategoryOption[]
  value: string
  onChange: (nextCategoryId: string) => void
}) {
  const router = useRouter()
  const [categories, setCategories] = useState(initialCategories)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [newName, setNewName] = useState("")
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{
    message: string
    isError: boolean
  } | null>(null)
  const [isPending, startTransition] = useTransition()

  const categoryNameById = new Map(
    categories.map((category) => [category.id, category.name])
  )

  function handleCreateCategory() {
    const trimmed = newName.trim()
    if (!trimmed || isPending) return

    setFeedback(null)
    const formData = new FormData()
    formData.set("type", "categories")
    formData.set("name", trimmed)

    startTransition(async () => {
      const result = await saveTaxonomy({}, formData)
      if (!result.success || !result.savedItem) {
        setFeedback({
          message: result.message ?? "Kategori tidak dapat ditambahkan.",
          isError: true,
        })
        return
      }

      const created = result.savedItem
      setCategories((current) =>
        [...current, created].sort((a, b) =>
          a.name.localeCompare(b.name, "id")
        )
      )
      onChange(created.id)
      setNewName("")
      setFeedback({
        message: `Kategori "${created.name}" ditambahkan dan dipilih.`,
        isError: false,
      })
      router.refresh()
    })
  }

  function handleDeleteCategory(category: CategoryOption) {
    if (isPending) return

    setFeedback(null)
    const formData = new FormData()
    formData.set("type", "categories")
    formData.set("id", category.id)

    startTransition(async () => {
      const result = await deleteTaxonomy({}, formData)
      if (!result.success) {
        setFeedback({
          message: result.message ?? "Kategori tidak dapat dihapus.",
          isError: true,
        })
        return
      }

      setCategories((current) =>
        current.filter((item) => item.id !== category.id)
      )
      if (value === category.id) {
        onChange("")
      }
      setConfirmDeleteId(null)
      setFeedback({
        message: `Kategori "${category.name}" berhasil dihapus.`,
        isError: false,
      })
      router.refresh()
    })
  }

  return (
    <Field>
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor="categoryId">Kategori</FieldLabel>
        {value ? (
          <button
            aria-label="Hapus kategori dari artikel"
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-destructive"
            onClick={() => onChange("")}
            title="Kosongkan kategori artikel ini"
            type="button"
          >
            <X aria-hidden="true" className="size-3" />
            Lepas kategori
          </button>
        ) : null}
      </div>

      <Select
        onValueChange={(nextValue) =>
          onChange(nextValue === "none" ? "" : (nextValue ?? ""))
        }
        value={value || "none"}
      >
        <SelectTrigger className="w-full" id="categoryId">
          <SelectValue placeholder="Pilih kategori">
            {(selectedValue) =>
              !selectedValue || selectedValue === "none"
                ? "Tanpa kategori"
                : (categoryNameById.get(String(selectedValue)) ??
                  "Tanpa kategori")
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">Tanpa kategori</SelectItem>
          {categories.map((category) => (
            <SelectItem key={category.id} value={category.id}>
              {category.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <input name="categoryId" type="hidden" value={value} />

      <Dialog
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            setConfirmDeleteId(null)
            setFeedback(null)
          }
        }}
        open={dialogOpen}
      >
        <DialogTrigger
          render={
            <button
              className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
              type="button"
            >
              <Settings2 aria-hidden="true" className="size-3.5" />
              Kelola / hapus kategori
            </button>
          }
        />
        <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-[calc(100%-1rem)] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Kelola Kategori Artikel</DialogTitle>
            <DialogDescription>
              Tambah atau hapus kategori langsung tanpa meninggalkan halaman
              artikel. Artikel yang memakai kategori terhapus otomatis menjadi
              tanpa kategori.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                aria-label="Nama kategori baru"
                disabled={isPending}
                maxLength={80}
                onChange={(event) => setNewName(event.currentTarget.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault()
                    handleCreateCategory()
                  }
                }}
                placeholder="Nama kategori baru..."
                value={newName}
              />
              <Button
                disabled={isPending || !newName.trim()}
                onClick={handleCreateCategory}
                size="sm"
                type="button"
              >
                <Plus aria-hidden="true" className="size-4" />
                Tambah
              </Button>
            </div>

            {feedback ? (
              <p
                aria-live="polite"
                className={
                  feedback.isError
                    ? "rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
                    : "rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs text-primary"
                }
                role={feedback.isError ? "alert" : "status"}
              >
                {feedback.message}
              </p>
            ) : null}

            {categories.length ? (
              <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {categories.map((category) => {
                  const isConfirming = confirmDeleteId === category.id
                  const isActive = value === category.id
                  return (
                    <li
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/20 px-3 py-2"
                      key={category.id}
                    >
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">
                          {category.name}
                        </span>
                        {isActive ? (
                          <span className="text-[11px] font-medium text-primary">
                            Dipilih di artikel ini
                          </span>
                        ) : null}
                      </div>

                      {isConfirming ? (
                        <div className="flex items-center gap-1.5">
                          <Button
                            disabled={isPending}
                            onClick={() => handleDeleteCategory(category)}
                            size="xs"
                            type="button"
                            variant="destructive"
                          >
                            {isPending ? "Menghapus..." : "Ya, hapus"}
                          </Button>
                          <Button
                            disabled={isPending}
                            onClick={() => setConfirmDeleteId(null)}
                            size="xs"
                            type="button"
                            variant="outline"
                          >
                            Batal
                          </Button>
                        </div>
                      ) : (
                        <Button
                          aria-label={`Hapus kategori ${category.name}`}
                          disabled={isPending}
                          onClick={() => setConfirmDeleteId(category.id)}
                          size="xs"
                          type="button"
                          variant="destructive"
                        >
                          <Trash2 aria-hidden="true" className="size-3" />
                          Hapus
                        </Button>
                      )}
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="rounded-lg border border-dashed border-border py-6 text-center text-xs text-muted-foreground">
                Belum ada kategori artikel.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </Field>
  )
}
