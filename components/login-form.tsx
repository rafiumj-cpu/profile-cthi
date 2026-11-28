"use client"

import Link from "next/link"
import { useActionState } from "react"

import { login } from "@/app/admin/actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, {})

  return (
    <Card className="overflow-hidden rounded-[22px] border-border p-0 shadow-[0_24px_70px_rgb(4_67_15/12%)]">
      <CardContent className="grid p-0 md:grid-cols-2">
        <form action={formAction} className="p-6 md:p-8">
          <FieldGroup>
            <div className="flex flex-col gap-2 text-center">
              <h1 className="text-2xl font-bold">Masuk ke Dashboard</h1>
              <p className="text-muted-foreground">
                Gunakan akun admin atau editor yang telah diundang.
              </p>
            </div>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                autoComplete="email"
                id="email"
                name="email"
                placeholder="nama@perusahaan.com"
                required
                type="email"
              />
            </Field>
            <Field>
              <div className="flex items-center justify-between gap-4">
                <FieldLabel htmlFor="password">Kata sandi</FieldLabel>
                <Link
                  className="text-sm underline-offset-4 hover:underline"
                  href="/admin/reset-password"
                >
                  Lupa kata sandi?
                </Link>
              </div>
              <Input
                autoComplete="current-password"
                id="password"
                name="password"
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
              {pending ? "Memeriksa..." : "Masuk"}
            </Button>
          </FieldGroup>
        </form>
        <div className="relative hidden min-h-80 bg-[#04430f] text-white md:flex md:flex-col md:justify-end md:p-8">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-primary)_0%,transparent_58%)] opacity-20"
          />
          <div className="relative space-y-3">
            <p className="font-heading text-2xl font-semibold">
              CompCTHI Company Profile
            </p>
            <p className="text-sm text-white/76">
              Kelola artikel edukasi, dokumentasi kegiatan, dan profil
              perusahaan dari satu dashboard.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
