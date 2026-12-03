"use client"

import { useActionState } from "react"
import Image from "next/image"

import {
  saveCompanyFounder,
  type CompanyActionState,
} from "@/app/staffcthi/(protected)/profil-company/actions"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type { CompanyProfile } from "@/lib/company"

import { FormStatusMessage, TextAreaField } from "./form-fields"

export function CompanyFounderForm({ profile }: { profile: CompanyProfile }) {
  const [state, formAction, pending] = useActionState<
    CompanyActionState,
    FormData
  >(saveCompanyFounder, {})

  return (
    <form action={formAction} className="space-y-6">
      <section className="space-y-5 rounded-xl border bg-card p-6">
        <div>
          <h2 className="font-heading text-lg font-semibold">Profil Founder</h2>
          <p className="text-sm text-muted-foreground">
            Informasi founder yang ditampilkan pada halaman Tentang.
          </p>
        </div>
        <FieldGroup className="grid gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="founder_name">Nama founder</FieldLabel>
            <Input
              defaultValue={profile.founder_name ?? ""}
              id="founder_name"
              maxLength={160}
              name="founder_name"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="founder_position">Jabatan</FieldLabel>
            <Input
              defaultValue={profile.founder_position ?? ""}
              id="founder_position"
              maxLength={160}
              name="founder_position"
            />
          </Field>
          <div className="md:col-span-2">
            <TextAreaField
              defaultValue={profile.founder_bio}
              id="founder_bio"
              label="Bio founder"
              maxLength={5000}
              name="founder_bio"
              rows={6}
            />
          </div>
          <Field>
            <FieldLabel htmlFor="founder_photo">
              Foto founder (JPG, PNG, WebP · maks. 5 MB)
            </FieldLabel>
            <Input
              accept="image/jpeg,image/png,image/webp"
              id="founder_photo"
              name="founder_photo"
              type="file"
            />
          </Field>
          {profile.founder_photo_url ? (
            <div className="flex items-center gap-3">
              <Image
                alt={`Foto ${profile.founder_name ?? "founder"}`}
                className="size-16 rounded-full border object-cover"
                height={64}
                src={profile.founder_photo_url}
                unoptimized
                width={64}
              />
              <p className="text-sm text-muted-foreground">Foto saat ini</p>
            </div>
          ) : null}
        </FieldGroup>
      </section>

      <FormStatusMessage state={state} />
      <Button disabled={pending} type="submit">
        {pending ? "Menyimpan..." : "Simpan profil founder"}
      </Button>
    </form>
  )
}
