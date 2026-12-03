"use client"

import { useActionState } from "react"

import {
  changeUserRole,
  inviteUser,
  setUserActive,
  type UserActionState,
} from "@/app/staffcthi/user-actions"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type { StaffProfile } from "@/lib/auth"

type AdminUser = StaffProfile & { email: string }

export function InviteAdminForm() {
  const [state, formAction, pending] = useActionState<
    UserActionState,
    FormData
  >(inviteUser, {})

  return (
    <form action={formAction} className="space-y-4 rounded-lg border p-4">
      <h2 className="font-heading font-semibold">Undang pengguna</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="fullName">Nama lengkap</FieldLabel>
          <Input autoComplete="name" id="fullName" name="fullName" required />
        </Field>
        <Field>
          <FieldLabel htmlFor="inviteEmail">Email</FieldLabel>
          <Input
            autoComplete="email"
            id="inviteEmail"
            name="email"
            required
            type="email"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="inviteRole">Role</FieldLabel>
          <select
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            defaultValue="editor"
            id="inviteRole"
            name="role"
          >
            <option value="editor">Editor</option>
            <option value="super_admin">Super Admin</option>
          </select>
        </Field>
      </div>
      {state.message ? (
        <p
          aria-live="polite"
          className={
            state.success
              ? "text-sm text-muted-foreground"
              : "text-sm text-destructive"
          }
        >
          {state.message}
        </p>
      ) : null}
      <Button disabled={pending} type="submit">
        {pending ? "Mengirim undangan..." : "Kirim undangan"}
      </Button>
    </form>
  )
}

function AdminUserRow({
  user,
  currentUserId,
}: {
  user: AdminUser
  currentUserId: string
}) {
  const [roleState, roleAction, rolePending] = useActionState<
    UserActionState,
    FormData
  >(changeUserRole, {})
  const [activeState, activeAction, activePending] = useActionState<
    UserActionState,
    FormData
  >(setUserActive, {})

  return (
    <tr className="border-b last:border-0">
      <td className="px-3 py-3">
        <p className="font-medium">{user.full_name}</p>
        <p className="text-sm text-muted-foreground">{user.email}</p>
      </td>
      <td className="px-3 py-3">
        <form action={roleAction} className="flex items-center gap-2">
          <input name="userId" type="hidden" value={user.id} />
          <select
            aria-label={`Role untuk ${user.full_name}`}
            className="h-9 rounded-md border border-input bg-background px-2 text-sm"
            defaultValue={user.role}
            disabled={user.id === currentUserId}
            name="role"
          >
            <option value="editor">Editor</option>
            <option value="super_admin">Super Admin</option>
          </select>
          <Button
            aria-label={`Simpan role ${user.full_name}`}
            disabled={rolePending || user.id === currentUserId}
            size="sm"
            type="submit"
            variant="outline"
          >
            Simpan
          </Button>
        </form>
      </td>
      <td className="px-3 py-3">{user.is_active ? "Aktif" : "Nonaktif"}</td>
      <td className="px-3 py-3">
        <form action={activeAction}>
          <input name="userId" type="hidden" value={user.id} />
          <input
            name="isActive"
            type="hidden"
            value={user.is_active ? "false" : "true"}
          />
          <Button
            disabled={activePending || user.id === currentUserId}
            size="sm"
            type="submit"
            variant={user.is_active ? "destructive" : "outline"}
          >
            {user.is_active ? "Nonaktifkan" : "Aktifkan"}
          </Button>
        </form>
        {roleState.message || activeState.message ? (
          <p
            aria-live="polite"
            className={`mt-2 text-xs ${
              (roleState.success && roleState.message) ||
              (activeState.success && activeState.message)
                ? "text-muted-foreground"
                : "text-destructive"
            }`}
          >
            {roleState.message ?? activeState.message}
          </p>
        ) : null}
      </td>
    </tr>
  )
}

export function AdminUserTable({
  users,
  currentUserId,
}: {
  users: AdminUser[]
  currentUserId: string
}) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead className="bg-muted/50 text-muted-foreground">
          <tr>
            <th className="px-3 py-3 font-medium">Pengguna</th>
            <th className="px-3 py-3 font-medium">Role</th>
            <th className="px-3 py-3 font-medium">Status</th>
            <th className="px-3 py-3 font-medium">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <AdminUserRow
              currentUserId={currentUserId}
              key={user.id}
              user={user}
            />
          ))}
          {users.length === 0 ? (
            <tr>
              <td
                className="px-3 py-8 text-center text-muted-foreground"
                colSpan={4}
              >
                Belum ada pengguna admin.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  )
}
