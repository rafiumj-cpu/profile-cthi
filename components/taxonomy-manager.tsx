"use client"

import { useActionState } from "react"

import {
  deleteTaxonomy,
  saveTaxonomy,
  type TaxonomyActionState,
} from "@/app/admin/(protected)/kategori/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type TaxonomyItem = { id: string; name: string; slug: string }

function TaxonomyForm({
  type,
  item,
}: {
  type: "categories" | "tags"
  item?: TaxonomyItem
}) {
  const [state, formAction, pending] = useActionState<
    TaxonomyActionState,
    FormData
  >(saveTaxonomy, {})
  const [deleteState, deleteAction, deletePending] = useActionState<
    TaxonomyActionState,
    FormData
  >(deleteTaxonomy, {})

  return (
    <div className="space-y-2 rounded-lg border p-3">
      <form action={formAction} className="flex flex-wrap gap-2">
        <input name="type" type="hidden" value={type} />
        <input name="id" type="hidden" value={item?.id ?? ""} />
        <Input
          aria-label={type === "categories" ? "Nama kategori" : "Nama tag"}
          className="min-w-40 flex-1"
          defaultValue={item?.name ?? ""}
          maxLength={80}
          name="name"
          placeholder={type === "categories" ? "Nama kategori" : "Nama tag"}
          required
        />
        <Button disabled={pending} size="sm" type="submit">
          {pending ? "Menyimpan..." : item ? "Simpan" : "Tambah"}
        </Button>
      </form>
      {item ? (
        <form action={deleteAction}>
          <input name="type" type="hidden" value={type} />
          <input name="id" type="hidden" value={item.id} />
          <Button
            disabled={deletePending}
            onClick={(event) => {
              if (!window.confirm(`Hapus "${item.name}"?`)) {
                event.preventDefault()
              }
            }}
            size="sm"
            type="submit"
            variant="ghost"
          >
            {deletePending ? "Menghapus..." : "Hapus"}
          </Button>
        </form>
      ) : null}
      {state.message || deleteState.message ? (
        <p
          aria-live="polite"
          className={
            state.success || deleteState.success
              ? "text-sm text-muted-foreground"
              : "text-sm text-destructive"
          }
          role="status"
        >
          {state.message ?? deleteState.message}
        </p>
      ) : null}
    </div>
  )
}

export function TaxonomyManager({
  categories,
  tags,
}: {
  categories: TaxonomyItem[]
  tags: TaxonomyItem[]
}) {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="space-y-4">
        <div>
          <h2 className="font-heading text-xl font-semibold">Kategori</h2>
          <p className="text-sm text-muted-foreground">
            Satu artikel dapat menggunakan satu kategori.
          </p>
        </div>
        <TaxonomyForm type="categories" />
        {categories.map((category) => (
          <TaxonomyForm item={category} key={category.id} type="categories" />
        ))}
      </section>
      <section className="space-y-4">
        <div>
          <h2 className="font-heading text-xl font-semibold">Tag</h2>
          <p className="text-sm text-muted-foreground">
            Artikel dapat memiliki beberapa tag.
          </p>
        </div>
        <TaxonomyForm type="tags" />
        {tags.map((tag) => (
          <TaxonomyForm item={tag} key={tag.id} type="tags" />
        ))}
      </section>
    </div>
  )
}
