"use client"

import { useActionState } from "react"
import Image from "next/image"

import {
  addTeamMember,
  deleteTeamMember,
  updateTeamMember,
  type CompanyActionState,
} from "@/app/admin/(protected)/profil-company/actions"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { TeamMember } from "@/lib/company"

function ActionMessage({ state }: { state: CompanyActionState }) {
  if (!state.message) {
    return null
  }

  return (
    <p
      aria-live="polite"
      className={
        state.success
          ? "text-sm text-muted-foreground"
          : "text-sm text-destructive"
      }
      role="status"
    >
      {state.message}
    </p>
  )
}

function AddTeamMemberForm({ sortOrder }: { sortOrder: number }) {
  const [state, formAction, pending] = useActionState<
    CompanyActionState,
    FormData
  >(addTeamMember, {})

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-xl border bg-card p-5"
    >
      <div>
        <h2 className="font-heading text-lg font-semibold">Tambah anggota</h2>
        <p className="text-sm text-muted-foreground">
          Foto anggota opsional, JPG/PNG/WebP maksimal 5 MB.
        </p>
      </div>
      <FieldGroup className="grid gap-4 md:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="new-member-name">Nama</FieldLabel>
          <Input id="new-member-name" maxLength={160} name="name" required />
        </Field>
        <Field>
          <FieldLabel htmlFor="new-member-position">Jabatan</FieldLabel>
          <Input id="new-member-position" name="position" />
        </Field>
        <Field className="md:col-span-2">
          <FieldLabel htmlFor="new-member-bio">Bio</FieldLabel>
          <Textarea id="new-member-bio" maxLength={5000} name="bio" rows={3} />
        </Field>
        <Field>
          <FieldLabel htmlFor="new-member-sort">Urutan tampil</FieldLabel>
          <Input
            defaultValue={sortOrder}
            id="new-member-sort"
            min={0}
            name="sort_order"
            required
            type="number"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="new-member-photo">Foto</FieldLabel>
          <Input
            accept="image/jpeg,image/png,image/webp"
            id="new-member-photo"
            name="photo"
            type="file"
          />
        </Field>
      </FieldGroup>
      <ActionMessage state={state} />
      <Button disabled={pending} type="submit">
        {pending ? "Menambahkan..." : "Tambah anggota"}
      </Button>
    </form>
  )
}

function TeamMemberCard({ member }: { member: TeamMember }) {
  const [updateState, updateAction, updatePending] = useActionState<
    CompanyActionState,
    FormData
  >(updateTeamMember, {})
  const [deleteState, deleteAction, deletePending] = useActionState<
    CompanyActionState,
    FormData
  >(deleteTeamMember, {})

  return (
    <article className="space-y-4 rounded-xl border bg-card p-5">
      <div className="flex items-center gap-4">
        {member.photo_url ? (
          <Image
            alt={`Foto ${member.name}`}
            className="size-16 shrink-0 rounded-full border object-cover"
            height={64}
            src={member.photo_url}
            unoptimized
            width={64}
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex size-16 shrink-0 items-center justify-center rounded-full bg-muted font-heading text-lg font-semibold"
          >
            {member.name.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <h3 className="truncate font-medium">{member.name}</h3>
          <p className="truncate text-sm text-muted-foreground">
            {member.position || "Jabatan belum diisi"}
          </p>
        </div>
      </div>
      <form action={updateAction} className="space-y-4">
        <input name="id" type="hidden" value={member.id} />
        <FieldGroup className="grid gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel htmlFor={`member-name-${member.id}`}>Nama</FieldLabel>
            <Input
              defaultValue={member.name}
              id={`member-name-${member.id}`}
              maxLength={160}
              name="name"
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`member-position-${member.id}`}>
              Jabatan
            </FieldLabel>
            <Input
              defaultValue={member.position ?? ""}
              id={`member-position-${member.id}`}
              name="position"
            />
          </Field>
          <Field className="md:col-span-2">
            <FieldLabel htmlFor={`member-bio-${member.id}`}>Bio</FieldLabel>
            <Textarea
              defaultValue={member.bio ?? ""}
              id={`member-bio-${member.id}`}
              maxLength={5000}
              name="bio"
              rows={3}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`member-sort-${member.id}`}>
              Urutan tampil
            </FieldLabel>
            <Input
              defaultValue={member.sort_order}
              id={`member-sort-${member.id}`}
              min={0}
              name="sort_order"
              required
              type="number"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`member-photo-${member.id}`}>
              Ganti foto
            </FieldLabel>
            <Input
              accept="image/jpeg,image/png,image/webp"
              id={`member-photo-${member.id}`}
              name="photo"
              type="file"
            />
          </Field>
        </FieldGroup>
        <ActionMessage state={updateState} />
        <div className="flex flex-wrap gap-2">
          <Button disabled={updatePending} type="submit">
            {updatePending ? "Menyimpan..." : "Simpan perubahan"}
          </Button>
        </div>
      </form>
      <form
        action={deleteAction}
        onSubmit={(event) => {
          if (!window.confirm(`Hapus anggota tim ${member.name}?`)) {
            event.preventDefault()
          }
        }}
      >
        <input name="id" type="hidden" value={member.id} />
        <Button disabled={deletePending} type="submit" variant="destructive">
          {deletePending ? "Menghapus..." : "Hapus anggota"}
        </Button>
        <ActionMessage state={deleteState} />
      </form>
    </article>
  )
}

export function TeamMemberManager({ members }: { members: TeamMember[] }) {
  const nextSortOrder =
    members.reduce(
      (highest, member) => Math.max(highest, member.sort_order),
      -1
    ) + 1

  return (
    <div className="space-y-6">
      <AddTeamMemberForm sortOrder={nextSortOrder} />
      <div className="grid gap-4 lg:grid-cols-2">
        {members.map((member) => (
          <TeamMemberCard key={member.id} member={member} />
        ))}
        {members.length === 0 ? (
          <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground lg:col-span-2">
            Belum ada anggota tim. Tambahkan anggota untuk menampilkannya di
            halaman publik.
          </p>
        ) : null}
      </div>
    </div>
  )
}
