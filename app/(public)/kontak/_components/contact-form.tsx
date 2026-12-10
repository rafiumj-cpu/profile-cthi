"use client"

import { useActionState, useEffect, useRef } from "react"
import { Send } from "lucide-react"

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

import { submitContactMessage, type ContactActionState } from "../actions"

const inputClass =
  "h-9 rounded-lg border-border bg-bg px-3 text-sm text-text transition focus-visible:border-primary focus-visible:ring-ring/25 sm:h-11 sm:rounded-xl sm:px-3.5"

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const [state, formAction, pending] = useActionState<
    ContactActionState,
    FormData
  >(submitContactMessage, {})

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset()
    }
  }, [state])

  return (
    <form action={formAction} className="space-y-3.5 sm:space-y-6" ref={formRef}>
      <FieldGroup className="gap-3 sm:gap-5">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-5">
          <Field className="gap-1.5 sm:gap-2">
            <FieldLabel
              className="text-xs font-medium text-text sm:text-sm"
              htmlFor="contact-name"
            >
              Nama lengkap
            </FieldLabel>
            <Input
              autoComplete="name"
              className={inputClass}
              id="contact-name"
              maxLength={120}
              name="name"
              placeholder="Nama Anda"
              required
            />
          </Field>
          <Field className="gap-1.5 sm:gap-2">
            <FieldLabel
              className="text-xs font-medium text-text sm:text-sm"
              htmlFor="contact-email"
            >
              Email
            </FieldLabel>
            <Input
              autoComplete="email"
              className={inputClass}
              id="contact-email"
              maxLength={254}
              name="email"
              placeholder="nama@contoh.com"
              required
              type="email"
            />
          </Field>
        </div>
        <Field className="gap-1.5 sm:gap-2">
          <FieldLabel
            className="text-xs font-medium text-text sm:text-sm"
            htmlFor="contact-phone"
          >
            Nomor telepon / WhatsApp (opsional)
          </FieldLabel>
          <Input
            autoComplete="tel"
            className={inputClass}
            id="contact-phone"
            maxLength={40}
            name="phone"
            placeholder="08xxxxxxxxxx"
            type="tel"
          />
        </Field>
        <Field className="gap-1.5 sm:gap-2">
          <FieldLabel
            className="text-xs font-medium text-text sm:text-sm"
            htmlFor="contact-subject"
          >
            Subjek
          </FieldLabel>
          <Input
            className={inputClass}
            id="contact-subject"
            maxLength={150}
            minLength={3}
            name="subject"
            placeholder="Contoh: Konsultasi budidaya hortikultura"
            required
          />
        </Field>
        <Field className="gap-1.5 sm:gap-2">
          <FieldLabel
            className="text-xs font-medium text-text sm:text-sm"
            htmlFor="contact-message"
          >
            Pesan
          </FieldLabel>
          <Textarea
            className="min-h-20 rounded-lg border-border bg-bg px-3 py-2 text-sm text-text transition focus-visible:border-primary focus-visible:ring-ring/25 sm:min-h-36 sm:rounded-xl sm:px-3.5 sm:py-3"
            id="contact-message"
            maxLength={5000}
            minLength={10}
            name="message"
            placeholder="Tuliskan pertanyaan, kondisi lahan, atau detail kerja sama..."
            required
            rows={3}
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
              ? "rounded-2xl border border-primary/30 bg-primary-soft px-4 py-3 text-sm font-medium text-primary-soft-foreground"
              : "rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
          }
          role={state.success ? "status" : "alert"}
        >
          {state.message}
        </p>
      ) : null}
      <button
        className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-60 sm:min-h-12 sm:w-auto sm:gap-2.5 sm:px-7 sm:py-3"
        disabled={pending}
        type="submit"
      >
        <Send aria-hidden="true" size={16} />
        {pending ? "Mengirim pesan..." : "Kirim pesan"}
      </button>
    </form>
  )
}
