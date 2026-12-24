"use client"

import { useActionState } from "react"

import {
  saveCompanyContact,
  type CompanyActionState,
} from "@/app/staffcthi/(protected)/profil-company/actions"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type { CompanyProfile } from "@/lib/company"

import { FormStatusMessage, TextAreaField, UrlField } from "./form-fields"

export function CompanyContactForm({ profile }: { profile: CompanyProfile }) {
  const [state, formAction, pending] = useActionState<
    CompanyActionState,
    FormData
  >(saveCompanyContact, {})

  return (
    <form action={formAction} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="space-y-6">
          <section className="space-y-5 rounded-xl border bg-card p-6">
        <div>
          <h2 className="font-heading text-lg font-semibold">Kontak</h2>
          <p className="text-sm text-muted-foreground">
            Email, telepon, WhatsApp, dan alamat yang tampil di halaman Kontak
            serta footer.
          </p>
        </div>
        <FieldGroup className="grid gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              autoComplete="email"
              defaultValue={profile.email ?? ""}
              id="email"
              name="email"
              type="email"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="phone">Telepon</FieldLabel>
            <Input
              autoComplete="tel"
              defaultValue={profile.phone ?? ""}
              id="phone"
              name="phone"
              type="tel"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="whatsapp">WhatsApp Perusahaan</FieldLabel>
            <Input
              autoComplete="tel"
              defaultValue={profile.whatsapp ?? ""}
              id="whatsapp"
              name="whatsapp"
              type="tel"
            />
            <p className="text-xs text-muted-foreground">
              Nomor resmi tim/admin perusahaan (terpisah dari WhatsApp Founder
              di menu Profil Founder).
            </p>
          </Field>
          <TextAreaField
            defaultValue={profile.address}
            id="address"
            label="Alamat"
            name="address"
            rows={3}
          />
        </FieldGroup>
      </section>

      <section className="space-y-5 rounded-xl border bg-card p-6">
        <div>
          <h2 className="font-heading text-lg font-semibold">Media Sosial</h2>
          <p className="text-sm text-muted-foreground">
            Gunakan tautan lengkap yang diawali https://.
          </p>
        </div>
        <FieldGroup className="grid gap-4 md:grid-cols-2">
          <UrlField
            defaultValue={profile.social_links?.website}
            id="website"
            label="Website"
            name="website"
          />
          <UrlField
            defaultValue={profile.social_links?.instagram}
            id="instagram"
            label="Instagram"
            name="instagram"
          />
          <UrlField
            defaultValue={profile.social_links?.facebook}
            id="facebook"
            label="Facebook"
            name="facebook"
          />
          <UrlField
            defaultValue={profile.social_links?.linkedin}
            id="linkedin"
            label="LinkedIn"
            name="linkedin"
          />
          <UrlField
            defaultValue={profile.social_links?.youtube}
            id="youtube"
            label="YouTube"
            name="youtube"
          />
          <UrlField
            defaultValue={profile.social_links?.tiktok}
            id="tiktok"
            label="TikTok"
            name="tiktok"
          />
          <UrlField
            defaultValue={profile.social_links?.komunitas}
            id="komunitas"
            label="Komunitas"
            name="komunitas"
          />
          </FieldGroup>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:overflow-y-auto lg:pr-1">
          <section className="space-y-4 rounded-xl border bg-card p-4">
            <div>
              <h2 className="font-heading font-semibold">Publikasi Kontak</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Perubahan kontak dan media sosial akan langsung diperbarui pada
                halaman Kontak dan footer situs.
              </p>
            </div>
            <FormStatusMessage state={state} />
            <Button className="w-full" disabled={pending} type="submit">
              {pending ? "Menyimpan..." : "Simpan kontak"}
            </Button>
          </section>
        </aside>
      </div>
    </form>
  )
}
