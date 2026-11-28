"use client"

import { useActionState } from "react"
import Image from "next/image"

import {
  saveCompanyProfile,
  type CompanyActionState,
} from "@/app/admin/(protected)/profil-company/actions"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { CompanyProfile } from "@/lib/company"

function TextArea({
  id,
  name,
  label,
  defaultValue,
  rows = 4,
  maxLength,
}: {
  id: string
  name: string
  label: string
  defaultValue: string | null
  rows?: number
  maxLength?: number
}) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Textarea
        defaultValue={defaultValue ?? ""}
        id={id}
        maxLength={maxLength}
        name={name}
        rows={rows}
      />
    </Field>
  )
}

function UrlField({
  id,
  name,
  label,
  defaultValue,
}: {
  id: string
  name: string
  label: string
  defaultValue: string | undefined
}) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        autoComplete="url"
        defaultValue={defaultValue ?? ""}
        id={id}
        name={name}
        placeholder="https://"
        type="url"
      />
    </Field>
  )
}

export function CompanyProfileForm({ profile }: { profile: CompanyProfile }) {
  const [state, formAction, pending] = useActionState<
    CompanyActionState,
    FormData
  >(saveCompanyProfile, {})

  return (
    <form action={formAction} className="space-y-8">
      <section className="space-y-4 rounded-xl border bg-card p-5">
        <div>
          <h2 className="font-heading text-lg font-semibold">Identitas</h2>
          <p className="text-sm text-muted-foreground">
            Informasi dasar yang ditampilkan pada halaman publik.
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
            <TextArea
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

      <section className="space-y-4 rounded-xl border bg-card p-5">
        <div>
          <h2 className="font-heading text-lg font-semibold">Profil</h2>
          <p className="text-sm text-muted-foreground">
            Ceritakan visi, misi, dan sejarah company.
          </p>
        </div>
        <FieldGroup className="grid gap-4 md:grid-cols-2">
          <TextArea
            defaultValue={profile.vision}
            id="vision"
            label="Visi"
            name="vision"
          />
          <TextArea
            defaultValue={profile.mission}
            id="mission"
            label="Misi"
            name="mission"
          />
          <div className="md:col-span-2">
            <TextArea
              defaultValue={profile.history}
              id="history"
              label="Sejarah"
              name="history"
              rows={5}
            />
          </div>
        </FieldGroup>
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-5">
        <div>
          <h2 className="font-heading text-lg font-semibold">Profil founder</h2>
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
            <TextArea
              defaultValue={profile.founder_bio}
              id="founder_bio"
              label="Bio founder"
              maxLength={5000}
              name="founder_bio"
              rows={5}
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

      <section className="space-y-4 rounded-xl border bg-card p-5">
        <div>
          <h2 className="font-heading text-lg font-semibold">Kontak</h2>
          <p className="text-sm text-muted-foreground">
            Email, telepon, dan WhatsApp divalidasi sebelum disimpan.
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
            <FieldLabel htmlFor="whatsapp">WhatsApp</FieldLabel>
            <Input
              autoComplete="tel"
              defaultValue={profile.whatsapp ?? ""}
              id="whatsapp"
              name="whatsapp"
              type="tel"
            />
          </Field>
          <TextArea
            defaultValue={profile.address}
            id="address"
            label="Alamat"
            name="address"
            rows={3}
          />
        </FieldGroup>
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-5">
        <div>
          <h2 className="font-heading text-lg font-semibold">Media sosial</h2>
          <p className="text-sm text-muted-foreground">
            Gunakan tautan lengkap yang diawali https://.
          </p>
        </div>
        <FieldGroup className="grid gap-4 md:grid-cols-2">
          <UrlField
            defaultValue={profile.social_links.website}
            id="website"
            label="Website"
            name="website"
          />
          <UrlField
            defaultValue={profile.social_links.instagram}
            id="instagram"
            label="Instagram"
            name="instagram"
          />
          <UrlField
            defaultValue={profile.social_links.facebook}
            id="facebook"
            label="Facebook"
            name="facebook"
          />
          <UrlField
            defaultValue={profile.social_links.linkedin}
            id="linkedin"
            label="LinkedIn"
            name="linkedin"
          />
          <UrlField
            defaultValue={profile.social_links.youtube}
            id="youtube"
            label="YouTube"
            name="youtube"
          />
        </FieldGroup>
      </section>

      {state.message ? (
        <p
          aria-live="polite"
          className={
            state.success
              ? "text-sm text-muted-foreground"
              : "text-sm text-destructive"
          }
          role="status"
        >
          {state.message}
        </p>
      ) : null}
      <Button disabled={pending} type="submit">
        {pending ? "Menyimpan..." : "Simpan profil"}
      </Button>
    </form>
  )
}
