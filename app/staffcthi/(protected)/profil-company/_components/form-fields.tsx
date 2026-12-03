"use client"

import type { CompanyActionState } from "@/app/staffcthi/(protected)/profil-company/actions"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

export function FormStatusMessage({ state }: { state: CompanyActionState }) {
  if (!state.message) return null
  return (
    <p
      aria-live="polite"
      className={
        state.success
          ? "rounded-lg border border-primary/25 bg-primary/8 px-3.5 py-2.5 text-sm font-medium text-primary"
          : "rounded-lg border border-destructive/25 bg-destructive/10 px-3.5 py-2.5 text-sm font-medium text-destructive"
      }
      role={state.success ? "status" : "alert"}
    >
      {state.message}
    </p>
  )
}

export function TextAreaField({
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

export function UrlField({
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
