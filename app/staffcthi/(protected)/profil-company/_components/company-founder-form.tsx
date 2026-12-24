"use client"

import { useActionState, useState } from "react"
import Image from "next/image"

import {
  saveCompanyFounder,
  type CompanyActionState,
} from "@/app/staffcthi/(protected)/profil-company/actions"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { CompanyProfile } from "@/lib/company"

import { FormStatusMessage } from "./form-fields"

function toWhatsAppPreviewUrl(phone: string | null) {
  if (!phone) return null
  let digits = phone.replace(/\D/g, "")
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`
  else if (digits.startsWith("8")) digits = `62${digits}`
  if (digits.length < 8 || digits.length > 15) return null
  return `https://wa.me/${digits}`
}

export function CompanyFounderForm({
  profile,
  missingWhatsappColumn = false,
}: {
  profile: CompanyProfile
  missingWhatsappColumn?: boolean
}) {
  const [founderName, setFounderName] = useState(profile.founder_name ?? "")
  const [founderPosition, setFounderPosition] = useState(
    profile.founder_position ?? ""
  )
  const [founderWhatsapp, setFounderWhatsapp] = useState(
    profile.founder_whatsapp ?? ""
  )
  const [founderBio, setFounderBio] = useState(profile.founder_bio ?? "")

  const [state, formAction, pending] = useActionState<
    CompanyActionState,
    FormData
  >(saveCompanyFounder, {})

  const savedWhatsapp = profile.founder_whatsapp?.trim() || null
  const savedWhatsappUrl = toWhatsAppPreviewUrl(savedWhatsapp)

  return (
    <form action={formAction} className="space-y-6">
      <section className="space-y-5 rounded-xl border bg-card p-6">
        <div>
          <h2 className="font-heading text-lg font-semibold">Profil Founder</h2>
          <p className="text-sm text-muted-foreground">
            Informasi founder yang ditampilkan pada halaman Tentang dan tautan
            konsultasi langsung di halaman Kontak.
          </p>
        </div>
        <FieldGroup className="grid gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="founder_name">Nama founder</FieldLabel>
            <Input
              id="founder_name"
              maxLength={160}
              name="founder_name"
              onChange={(event) => setFounderName(event.target.value)}
              value={founderName}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="founder_position">Jabatan</FieldLabel>
            <Input
              id="founder_position"
              maxLength={160}
              name="founder_position"
              onChange={(event) => setFounderPosition(event.target.value)}
              value={founderPosition}
            />
          </Field>
          <div className="md:col-span-2">
            <Field>
              <FieldLabel htmlFor="founder_whatsapp">
                WhatsApp Founder / Formulator (opsional)
              </FieldLabel>
              <Input
                autoComplete="tel"
                id="founder_whatsapp"
                name="founder_whatsapp"
                onChange={(event) => setFounderWhatsapp(event.target.value)}
                placeholder="08xxxxxxxxxx"
                type="tel"
                value={founderWhatsapp}
              />
              <p className="text-xs text-muted-foreground">
                Nomor WhatsApp pribadi/langsung Founder untuk konsultasi di
                halaman Kontak — terpisah dari WhatsApp Perusahaan di menu
                Kontak.
              </p>
              {savedWhatsapp && savedWhatsappUrl ? (
                <p className="text-xs text-primary">
                  Tersimpan di database:{" "}
                  <strong className="font-semibold tabular-nums">
                    {savedWhatsapp}
                  </strong>{" "}
                  ·{" "}
                  <a
                    className="underline hover:opacity-80"
                    href={savedWhatsappUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    Tes tautan WhatsApp
                  </a>
                </p>
              ) : !missingWhatsappColumn ? (
                <p className="text-xs text-muted-foreground">
                  Status database: belum ada nomor WhatsApp Founder yang
                  tersimpan.
                </p>
              ) : null}
              {missingWhatsappColumn ? (
                <div
                  className="mt-2 space-y-1.5 rounded-lg border border-warning/40 bg-warning/10 p-3 text-xs text-foreground"
                  role="alert"
                >
                  <p className="font-semibold text-warning">
                    Kolom <code>founder_whatsapp</code> belum ada di database
                    Supabase.
                  </p>
                  <p className="text-muted-foreground">
                    Jalankan SQL berikut di Supabase Dashboard → SQL Editor agar
                    nomor WhatsApp Founder dapat disimpan terpisah dari WhatsApp
                    perusahaan:
                  </p>
                  <pre className="overflow-x-auto rounded-md border bg-background p-2 font-mono text-[11px]">
{`alter table public.company_profile
  add column if not exists founder_whatsapp text;

notify pgrst, 'reload schema';`}
                  </pre>
                </div>
              ) : null}
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field>
              <FieldLabel htmlFor="founder_bio">Bio founder</FieldLabel>
              <Textarea
                id="founder_bio"
                maxLength={5000}
                name="founder_bio"
                onChange={(event) => setFounderBio(event.target.value)}
                rows={6}
                value={founderBio}
              />
            </Field>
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
