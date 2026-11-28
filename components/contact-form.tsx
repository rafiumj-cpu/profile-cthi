"use client"

import { useActionState } from "react"

import {
  submitContactMessage,
  type ContactActionState,
} from "@/app/kontak/actions"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

export function ContactForm() {
  const [state, formAction, pending] = useActionState<
    ContactActionState,
    FormData
  >(submitContactMessage, {})

  return (
    <form action={formAction} className="space-y-6">
      <FieldGroup>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="contact-name">Nama</FieldLabel>
            <Input
              autoComplete="name"
              id="contact-name"
              maxLength={120}
              name="name"
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="contact-email">Email</FieldLabel>
            <Input
              autoComplete="email"
              id="contact-email"
              maxLength={254}
              name="email"
              required
              type="email"
            />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor="contact-phone">Nomor telepon (opsional)</FieldLabel>
          <Input
            autoComplete="tel"
            id="contact-phone"
            maxLength={40}
            name="phone"
            type="tel"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="contact-subject">Subjek</FieldLabel>
          <Input
            id="contact-subject"
            maxLength={150}
            minLength={3}
            name="subject"
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="contact-message">Pesan</FieldLabel>
          <Textarea
            id="contact-message"
            maxLength={5000}
            minLength={10}
            name="message"
            required
            rows={7}
          />
        </Field>
      </FieldGroup>
      <div
        aria-hidden="true"
        className="absolute -left-[10000px] size-px overflow-hidden"
      >
        <label htmlFor="contact-website">Website</label>
        <input
          autoComplete="off"
          id="contact-website"
          name="website"
          tabIndex={-1}
        />
      </div>
      {state.message ? (
        <p
          aria-live="polite"
          className={
            state.success
              ? "text-sm text-primary"
              : "text-sm text-destructive"
          }
          role={state.success ? "status" : "alert"}
        >
          {state.message}
        </p>
      ) : null}
      <Button disabled={pending} type="submit">
        {pending ? "Mengirim..." : "Kirim pesan"}
      </Button>
    </form>
  )
}
