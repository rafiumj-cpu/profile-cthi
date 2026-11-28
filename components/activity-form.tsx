"use client"

import Link from "next/link"
import { useActionState, useState } from "react"

import {
  saveActivity,
  type ActivityActionState,
} from "@/app/admin/(protected)/kegiatan/actions"
import {
  ActivityPhotoManager,
  type ActivityPhotoValue,
} from "@/components/activity-photo-manager"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DialogClose } from "@/components/ui/dialog"

export type ActivityFormValue = {
  id: string
  title: string
  slug: string
  event_date: string
  location: string | null
  description: string | null
  cover_url: string | null
  video_url: string | null
  status: "draft" | "published"
}

export function ActivityForm({
  activity,
  photos,
  coverPath,
  dialogMode = false,
}: {
  activity?: ActivityFormValue
  photos: ActivityPhotoValue[]
  coverPath: string
  dialogMode?: boolean
}) {
  const [state, formAction, pending] = useActionState<
    ActivityActionState,
    FormData
  >(saveActivity, {})
  const [status, setStatus] = useState(activity?.status ?? "draft")
  const [selectedCoverPath, setSelectedCoverPath] = useState(coverPath)

  return (
    <form action={formAction} className="space-y-8">
      <input name="activityId" type="hidden" value={activity?.id ?? ""} />
      <input name="status" type="hidden" value={status} />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="title">Judul kegiatan</FieldLabel>
              <Input
                autoFocus={!activity}
                defaultValue={activity?.title ?? ""}
                id="title"
                maxLength={200}
                name="title"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="slug">Slug</FieldLabel>
              <Input
                defaultValue={activity?.slug ?? ""}
                id="slug"
                name="slug"
                placeholder="otomatis-dari-judul"
              />
              <p className="text-xs text-muted-foreground">
                Isi slug sendiri atau kosongkan agar dibuat dari judul.
              </p>
            </Field>
            <Field>
              <FieldLabel htmlFor="eventDate">Tanggal kegiatan</FieldLabel>
              <Input
                defaultValue={activity?.event_date ?? ""}
                id="eventDate"
                name="eventDate"
                required
                type="date"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="location">Lokasi</FieldLabel>
              <Input
                defaultValue={activity?.location ?? ""}
                id="location"
                maxLength={200}
                name="location"
                placeholder="Lokasi kegiatan"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="description">Deskripsi</FieldLabel>
              <Textarea
                defaultValue={activity?.description ?? ""}
                id="description"
                maxLength={10000}
                name="description"
                rows={8}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="videoUrl">Link video YouTube</FieldLabel>
              <Input
                defaultValue={activity?.video_url ?? ""}
                id="videoUrl"
                name="videoUrl"
                placeholder="https://youtu.be/..."
                type="url"
              />
            </Field>
          </FieldGroup>
        </div>

        <aside className="space-y-5">
          <section className="space-y-4 rounded-xl border bg-card p-4">
            <h2 className="font-heading font-semibold">Publikasi</h2>
            <Field>
              <FieldLabel>Status</FieldLabel>
              <Select
                onValueChange={(value) => {
                  if (value === "draft" || value === "published") {
                    setStatus(value)
                  }
                }}
                value={status}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem disabled={!selectedCoverPath} value="published">
                    Published
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Foto sampul wajib dipilih sebelum kegiatan diterbitkan.
              </p>
            </Field>
          </section>
          <section className="space-y-3 rounded-xl border bg-card p-4">
            <h2 className="font-heading font-semibold">Foto kegiatan</h2>
            <ActivityPhotoManager
              initialCoverPath={selectedCoverPath}
              initialPhotos={photos}
              onCoverPathChange={setSelectedCoverPath}
            />
          </section>
        </aside>
      </div>

      {state.message ? (
        <p
          aria-live="polite"
          className={
            state.success
              ? "text-sm text-amber-700"
              : "text-sm text-destructive"
          }
          role={state.success ? "status" : "alert"}
        >
          {state.message}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <Button disabled={pending} type="submit">
          {pending ? "Menyimpan..." : "Simpan kegiatan"}
        </Button>
        {dialogMode ? (
          <DialogClose render={<Button type="button" variant="outline" />}>
            Batal
          </DialogClose>
        ) : (
          <Button
            nativeButton={false}
            render={<Link href="/admin/kegiatan" />}
            type="button"
            variant="outline"
          >
            Batal
          </Button>
        )}
      </div>
    </form>
  )
}
