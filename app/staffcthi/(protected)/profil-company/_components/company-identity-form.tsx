"use client"

import { useActionState } from "react"
import Image from "next/image"

import {
  saveCompanyIdentity,
  type CompanyActionState,
} from "@/app/staffcthi/(protected)/profil-company/actions"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type { CompanyProfile } from "@/lib/company"

import { FormStatusMessage, TextAreaField } from "./form-fields"

export function CompanyIdentityForm({ profile }: { profile: CompanyProfile }) {
  const [state, formAction, pending] = useActionState<
    CompanyActionState,
    FormData
  >(saveCompanyIdentity, {})

  return (
    <form action={formAction} className="space-y-6">
      <section className="space-y-5 rounded-xl border bg-card p-6">
        <div>
          <h2 className="font-heading text-lg font-semibold">
            Identitas Perusahaan
          </h2>
          <p className="text-sm text-muted-foreground">
            Informasi dasar dan logo yang ditampilkan pada halaman publik.
          </p>
        </div>
        <FieldGroup className="grid gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="name">Nama company</FieldLabel>
            <Input
              defaultValue={profile.name ?? ""}
              id="name"
              maxLength={160}
              name="name"
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="tagline">Tagline</FieldLabel>
            <Input
              defaultValue={profile.tagline ?? ""}
              id="tagline"
              name="tagline"
            />
          </Field>
          <div className="md:col-span-2">
            <TextAreaField
              defaultValue={profile.about}
              id="about"
              label="Tentang company"
              name="about"
              rows={5}
            />
          </div>
          <Field>
            <FieldLabel htmlFor="logo">
              Logo (JPG, PNG, WebP · maks. 5 MB)
            </FieldLabel>
            <Input
              accept="image/jpeg,image/png,image/webp"
              id="logo"
              name="logo"
              type="file"
            />
          </Field>
          {profile.logo_url ? (
            <div className="flex items-center gap-3">
              <Image
                alt={`Logo ${profile.name ?? "company"}`}
                className="size-16 rounded-lg border object-contain"
                height={64}
                src={profile.logo_url}
                unoptimized
                width={64}
              />
              <p className="text-sm text-muted-foreground">Logo saat ini</p>
            </div>
          ) : null}
        </FieldGroup>
      </section>

      <FormStatusMessage state={state} />
      <Button disabled={pending} type="submit">
        {pending ? "Menyimpan..." : "Simpan identitas"}
      </Button>
    </form>
  )
}
