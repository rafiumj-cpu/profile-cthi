"use client"

import Link from "next/link"
import { useActionState } from "react"

import {
  requestPasswordReset,
  updatePassword,
  type AuthActionState,
} from "@/app/staffcthi/actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function PasswordResetRequestForm() {
  const [state, formAction, pending] = useActionState<
    AuthActionState,
    FormData
  >(requestPasswordReset, {})

  return (
    <Card>
      <CardContent className="p-6 md:p-8">
        <form action={formAction}>
          <FieldGroup>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold">Reset kata sandi</h1>
              <p className="text-sm text-muted-foreground">
                Masukkan email akun admin untuk menerima tautan reset.
              </p>
            </div>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                autoComplete="email"
                id="email"
                name="email"
                required
                type="email"
              />
            </Field>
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
            <Button className="w-full" disabled={pending} type="submit">
              {pending ? "Mengirim..." : "Kirim tautan reset"}
            </Button>
            <FieldDescription className="text-center">
              <Link
                className="underline underline-offset-4"
                href="/staffcthi/login"
              >
                Kembali ke login
              </Link>
            </FieldDescription>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}

export function PasswordUpdateForm() {
  const [state, formAction, pending] = useActionState<
    AuthActionState,
    FormData
  >(updatePassword, {})

  return (
    <Card>
      <CardContent className="p-6 md:p-8">
        <form action={formAction}>
          <FieldGroup>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold">Buat kata sandi baru</h1>
              <p className="text-sm text-muted-foreground">
                Gunakan minimal 12 karakter.
              </p>
            </div>
            <Field>
              <FieldLabel htmlFor="password">Kata sandi baru</FieldLabel>
              <Input
                autoComplete="new-password"
                id="password"
                minLength={12}
                name="password"
                required
                type="password"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="confirmPassword">
                Ulangi kata sandi
              </FieldLabel>
              <Input
                autoComplete="new-password"
                id="confirmPassword"
                minLength={12}
                name="confirmPassword"
                required
                type="password"
              />
            </Field>
            {state.message ? (
              <p aria-live="polite" className="text-sm text-destructive">
                {state.message}
              </p>
            ) : null}
            <Button className="w-full" disabled={pending} type="submit">
              {pending ? "Menyimpan..." : "Simpan kata sandi"}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
