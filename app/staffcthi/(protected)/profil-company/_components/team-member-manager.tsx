"use client"

import { useActionState, useState } from "react"
import Image from "next/image"
import { PencilIcon, PlusIcon, Trash2Icon, UsersIcon } from "lucide-react"

import {
  addTeamMember,
  deleteTeamMember,
  updateTeamMember,
  type CompanyActionState,
} from "@/app/staffcthi/(protected)/profil-company/actions"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import type { TeamMember } from "@/lib/company"

function ModalStatusMessage({ state }: { state: CompanyActionState }) {
  if (!state.message) return null
  return (
    <p
      aria-live="polite"
      className={
        state.success
          ? "rounded-lg border border-primary/25 bg-primary/8 px-3 py-2 text-sm text-primary"
          : "rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive"
      }
      role={state.success ? "status" : "alert"}
    >
      {state.message}
    </p>
  )
}

function AddTeamMemberForm({
  sortOrder,
  onSuccess,
}: {
  sortOrder: number
  onSuccess: (message: string) => void
}) {
  const [state, formAction, pending] = useActionState<
    CompanyActionState,
    FormData
  >(async (prev, formData) => {
    const result = await addTeamMember(prev, formData)
    if (result.success) {
      onSuccess(result.message ?? "Anggota tim berhasil ditambahkan.")
    }
    return result
  }, {})

  return (
    <form action={formAction} className="space-y-5">
      <FieldGroup className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="new-member-name">Nama</FieldLabel>
          <Input
            id="new-member-name"
            maxLength={160}
            name="name"
            placeholder="Nama lengkap anggota"
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="new-member-position">Jabatan</FieldLabel>
          <Input
            id="new-member-position"
            name="position"
            placeholder="Contoh: Agronomis Lapangan"
          />
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor="new-member-bio">Bio</FieldLabel>
          <Textarea
            id="new-member-bio"
            maxLength={5000}
            name="bio"
            placeholder="Deskripsi singkat peran atau pengalaman..."
            rows={3}
          />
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
          <FieldLabel htmlFor="new-member-photo">
            Foto (JPG/PNG/WebP · maks. 5 MB)
          </FieldLabel>
          <Input
            accept="image/jpeg,image/png,image/webp"
            id="new-member-photo"
            name="photo"
            type="file"
          />
        </Field>
      </FieldGroup>

      <ModalStatusMessage state={state} />

      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>
          Batal
        </DialogClose>
        <Button disabled={pending} type="submit">
          {pending ? "Menambahkan..." : "Tambah anggota"}
        </Button>
      </DialogFooter>
    </form>
  )
}

function EditTeamMemberForm({
  member,
  onSuccess,
}: {
  member: TeamMember
  onSuccess: (message: string) => void
}) {
  const [state, formAction, pending] = useActionState<
    CompanyActionState,
    FormData
  >(async (prev, formData) => {
    const result = await updateTeamMember(prev, formData)
    if (result.success) {
      onSuccess(result.message ?? "Anggota tim berhasil diperbarui.")
    }
    return result
  }, {})

  return (
    <form action={formAction} className="space-y-5">
      <input name="id" type="hidden" value={member.id} />
      <FieldGroup className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor={`edit-member-name-${member.id}`}>Nama</FieldLabel>
          <Input
            defaultValue={member.name}
            id={`edit-member-name-${member.id}`}
            maxLength={160}
            name="name"
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`edit-member-position-${member.id}`}>
            Jabatan
          </FieldLabel>
          <Input
            defaultValue={member.position ?? ""}
            id={`edit-member-position-${member.id}`}
            name="position"
          />
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor={`edit-member-bio-${member.id}`}>Bio</FieldLabel>
          <Textarea
            defaultValue={member.bio ?? ""}
            id={`edit-member-bio-${member.id}`}
            maxLength={5000}
            name="bio"
            rows={3}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`edit-member-sort-${member.id}`}>
            Urutan tampil
          </FieldLabel>
          <Input
            defaultValue={member.sort_order}
            id={`edit-member-sort-${member.id}`}
            min={0}
            name="sort_order"
            required
            type="number"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`edit-member-photo-${member.id}`}>
            Ganti foto (opsional)
          </FieldLabel>
          <Input
            accept="image/jpeg,image/png,image/webp"
            id={`edit-member-photo-${member.id}`}
            name="photo"
            type="file"
          />
        </Field>
      </FieldGroup>

      {member.photo_url ? (
        <div className="flex items-center gap-3 rounded-lg border bg-muted/40 p-2.5">
          <Image
            alt={`Foto ${member.name}`}
            className="size-12 shrink-0 rounded-full border object-cover"
            height={48}
            src={member.photo_url}
            unoptimized
            width={48}
          />
          <p className="text-xs text-muted-foreground">
            Foto saat ini akan tetap digunakan jika Anda tidak mengunggah foto
            baru.
          </p>
        </div>
      ) : null}

      <ModalStatusMessage state={state} />

      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>
          Batal
        </DialogClose>
        <Button disabled={pending} type="submit">
          {pending ? "Menyimpan..." : "Simpan perubahan"}
        </Button>
      </DialogFooter>
    </form>
  )
}

function DeleteTeamMemberForm({
  member,
  onSuccess,
}: {
  member: TeamMember
  onSuccess: (message: string) => void
}) {
  const [state, formAction, pending] = useActionState<
    CompanyActionState,
    FormData
  >(async (prev, formData) => {
    const result = await deleteTeamMember(prev, formData)
    if (result.success) {
      onSuccess(result.message ?? "Anggota tim berhasil dihapus.")
    }
    return result
  }, {})

  return (
    <form action={formAction} className="space-y-4">
      <input name="id" type="hidden" value={member.id} />
      <ModalStatusMessage state={state} />
      <AlertDialogFooter>
        <AlertDialogCancel type="button">Batal</AlertDialogCancel>
        <Button disabled={pending} type="submit" variant="destructive">
          {pending ? "Menghapus..." : "Hapus anggota"}
        </Button>
      </AlertDialogFooter>
    </form>
  )
}

export function TeamMemberManager({ members }: { members: TeamMember[] }) {
  const [addOpen, setAddOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null)
  const [deletingMember, setDeletingMember] = useState<TeamMember | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const nextSortOrder =
    members.reduce(
      (highest, member) => Math.max(highest, member.sort_order),
      -1
    ) + 1

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
          <UsersIcon aria-hidden="true" className="size-4" />
          <span>
            Total <strong className="text-foreground">{members.length}</strong>{" "}
            anggota tim
          </span>
        </div>

        <Button
          onClick={() => {
            setFeedback(null)
            setAddOpen(true)
          }}
          type="button"
        >
          <PlusIcon aria-hidden="true" />
          Tambah Anggota
        </Button>
      </div>

      {feedback ? (
        <p
          aria-live="polite"
          className="rounded-lg border border-primary/25 bg-primary/8 px-3.5 py-2.5 text-sm font-medium text-primary"
          role="status"
        >
          {feedback}
        </p>
      ) : null}

      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">Urutan</TableHead>
              <TableHead>Anggota</TableHead>
              <TableHead>Jabatan</TableHead>
              <TableHead>Bio</TableHead>
              <TableHead className="w-36 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.length === 0 ? (
              <TableRow>
                <TableCell
                  className="h-32 text-center whitespace-normal text-muted-foreground"
                  colSpan={5}
                >
                  Belum ada anggota tim. Klik{" "}
                  <button
                    className="cursor-pointer font-medium text-primary underline underline-offset-4"
                    onClick={() => setAddOpen(true)}
                    type="button"
                  >
                    Tambah Anggota
                  </button>{" "}
                  untuk menambahkan anggota baru.
                </TableCell>
              </TableRow>
            ) : (
              members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    #{member.sort_order}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {member.photo_url ? (
                        <Image
                          alt={`Foto ${member.name}`}
                          className="size-10 shrink-0 rounded-full border object-cover"
                          height={40}
                          src={member.photo_url}
                          unoptimized
                          width={40}
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted font-heading text-sm font-semibold text-muted-foreground"
                        >
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <span className="font-medium text-foreground">
                        {member.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {member.position || "—"}
                  </TableCell>
                  <TableCell className="max-w-md whitespace-normal text-muted-foreground">
                    {member.bio ? (
                      <p className="line-clamp-2">{member.bio}</p>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Button
                        aria-label={`Edit ${member.name}`}
                        onClick={() => {
                          setFeedback(null)
                          setEditingMember(member)
                        }}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        <PencilIcon aria-hidden="true" className="size-3.5" />
                        Edit
                      </Button>
                      <Button
                        aria-label={`Hapus ${member.name}`}
                        onClick={() => {
                          setFeedback(null)
                          setDeletingMember(member)
                        }}
                        size="icon-sm"
                        type="button"
                        variant="destructive"
                      >
                        <Trash2Icon aria-hidden="true" className="size-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog onOpenChange={setAddOpen} open={addOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Tambah Anggota Tim</DialogTitle>
            <DialogDescription>
              Lengkapi data anggota tim baru yang akan ditampilkan di halaman
              Tentang.
            </DialogDescription>
          </DialogHeader>
          {addOpen ? (
            <AddTeamMemberForm
              onSuccess={(message) => {
                setAddOpen(false)
                setFeedback(message)
              }}
              sortOrder={nextSortOrder}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        onOpenChange={(open) => {
          if (!open) setEditingMember(null)
        }}
        open={editingMember !== null}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Anggota Tim</DialogTitle>
            <DialogDescription>
              Perbarui informasi, urutan tampil, atau foto anggota tim.
            </DialogDescription>
          </DialogHeader>
          {editingMember ? (
            <EditTeamMemberForm
              key={editingMember.id}
              member={editingMember}
              onSuccess={(message) => {
                setEditingMember(null)
                setFeedback(message)
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog
        onOpenChange={(open) => {
          if (!open) setDeletingMember(null)
        }}
        open={deletingMember !== null}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus anggota tim?</AlertDialogTitle>
            <AlertDialogDescription>
              Anggota tim{" "}
              <strong className="text-foreground">
                {deletingMember?.name}
              </strong>{" "}
              akan dihapus permanen beserta fotonya dari penyimpanan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deletingMember ? (
            <DeleteTeamMemberForm
              key={deletingMember.id}
              member={deletingMember}
              onSuccess={(message) => {
                setDeletingMember(null)
                setFeedback(message)
              }}
            />
          ) : null}
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
