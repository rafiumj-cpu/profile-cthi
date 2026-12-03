"use client"

import Image from "next/image"
import Link from "next/link"
import { useActionState } from "react"

import { login } from "@/app/staffcthi/actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function LoginForm({
  companyName = "CompCTHI",
  logoUrl = null,
}: {
  companyName?: string
  logoUrl?: string | null
}) {
  const [state, formAction, pending] = useActionState(login, {})

  return (
    <Card className="overflow-hidden rounded-[22px] border-border p-0 shadow-elevated">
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
                  href="/staffcthi/reset-password"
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
        <div className="relative hidden min-h-96 overflow-hidden bg-gradient-to-br from-hero-from via-hero-via to-hero-to text-hero-foreground md:flex md:flex-col md:justify-between md:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-hero-glow blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-16 size-56 rounded-full bg-hero-glow-soft blur-3xl"
          />

          <div className="relative flex flex-1 items-center justify-center py-6">
            <div className="relative grid size-40 place-items-center overflow-hidden rounded-full border-[5px] border-brand-badge-bg bg-brand-badge-bg text-3xl font-bold tracking-tight text-brand-badge-foreground shadow-hero ring-8 ring-white/12">
              {logoUrl ? (
                <Image
                  alt={`Logo ${companyName}`}
                  className="rounded-full object-cover"
                  fill
                  priority
                  sizes="160px"
                  src={logoUrl}
                />
              ) : (
                <span>CTHI</span>
              )}
            </div>
          </div>

          <div className="relative space-y-2.5">
            <p className="text-xs font-semibold tracking-[0.17em] text-hero-eyebrow uppercase">
              Admin Panel
            </p>
            <p className="text-2xl leading-tight font-semibold tracking-tight">
              {companyName}
            </p>
            <p className="text-sm leading-relaxed text-hero-foreground/80">
              Kelola artikel edukasi, dokumentasi kegiatan, produk, dan profil
              perusahaan dari satu dashboard.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
