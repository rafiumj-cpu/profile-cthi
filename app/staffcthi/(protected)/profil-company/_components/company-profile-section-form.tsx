"use client"

import { useActionState } from "react"

import {
  saveCompanyProfileSection,
  type CompanyActionState,
} from "@/app/staffcthi/(protected)/profil-company/actions"
import { Button } from "@/components/ui/button"
import { FieldGroup } from "@/components/ui/field"
import type { CompanyProfile } from "@/lib/company"

import { FormStatusMessage, TextAreaField } from "./form-fields"

export function CompanyProfileSectionForm({
  profile,
}: {
  profile: CompanyProfile
}) {
  const [state, formAction, pending] = useActionState<
    CompanyActionState,
    FormData
  >(saveCompanyProfileSection, {})

  return (
    <form action={formAction} className="space-y-6">
      <section className="space-y-5 rounded-xl border bg-card p-6">
        <div>
          <h2 className="font-heading text-lg font-semibold">
            Visi, Misi &amp; Sejarah
          </h2>
          <p className="text-sm text-muted-foreground">
            Ceritakan visi, misi, dan perjalanan sejarah perusahaan.
          </p>
        </div>
        <FieldGroup className="grid gap-4 md:grid-cols-2">
          <TextAreaField
            defaultValue={profile.vision}
            id="vision"
            label="Visi"
            name="vision"
            rows={5}
          />
          <TextAreaField
            defaultValue={profile.mission}
            id="mission"
            label="Misi"
            name="mission"
            rows={5}
          />
          <div className="md:col-span-2">
            <TextAreaField
              defaultValue={profile.history}
              id="history"
              label="Sejarah"
              name="history"
              rows={6}
            />
          </div>
        </FieldGroup>
      </section>

      <FormStatusMessage state={state} />
      <Button disabled={pending} type="submit">
        {pending ? "Menyimpan..." : "Simpan profil"}
      </Button>
    </form>
  )
}
