"use client"

import { useActionState, useEffect, useRef } from "react"
import { Send } from "lucide-react"

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

import { submitContactMessage, type ContactActionState } from "../actions"

const inputClass =
  "h-11 rounded-xl border-[#d8e0d8] bg-[#f9fbf9] px-3.5 text-sm transition focus-visible:border-[#0a5a1a] focus-visible:ring-[#0a5a1a]/20 dark:border-[#253129] dark:bg-[#0f1511]"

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
    <form action={formAction} className="space-y-6" ref={formRef}>
      <FieldGroup>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field>
            <FieldLabel
              className="text-sm font-medium text-[#14201a] dark:text-[#e9f0ea]"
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
              placeholder="Masukkan nama Anda"
              required
            />
          </Field>
          <Field>
            <FieldLabel
              className="text-sm font-medium text-[#14201a] dark:text-[#e9f0ea]"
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
        <Field>
          <FieldLabel
            className="text-sm font-medium text-[#14201a] dark:text-[#e9f0ea]"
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
        <Field>
          <FieldLabel
            className="text-sm font-medium text-[#14201a] dark:text-[#e9f0ea]"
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
        <Field>
          <FieldLabel
            className="text-sm font-medium text-[#14201a] dark:text-[#e9f0ea]"
            htmlFor="contact-message"
          >
            Pesan
          </FieldLabel>
          <Textarea
            className="rounded-xl border-[#d8e0d8] bg-[#f9fbf9] px-3.5 py-3 text-sm transition focus-visible:border-[#0a5a1a] focus-visible:ring-[#0a5a1a]/20 dark:border-[#253129] dark:bg-[#0f1511]"
            id="contact-message"
            maxLength={5000}
            minLength={10}
            name="message"
            placeholder="Tuliskan pertanyaan, kondisi lahan, atau detail kerja sama yang ingin didiskusikan..."
            required
            rows={6}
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
              ? "rounded-2xl border border-[#98cf93]/50 bg-[#dff4dc] px-4 py-3 text-sm font-medium text-[#06260c] dark:border-[#98cf93]/30 dark:bg-[#17301a] dark:text-[#dff4dc]"
              : "rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
          }
          role={state.success ? "status" : "alert"}
        >
          {state.message}
        </p>
      ) : null}
      <button
        className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#0f3d2e] px-7 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#1a5c45] disabled:pointer-events-none disabled:opacity-60 dark:bg-[#dff4dc] dark:text-[#06260c] dark:hover:bg-[#c9ecc5]"
        disabled={pending}
        type="submit"
      >
        <Send aria-hidden="true" size={16} />
        {pending ? "Mengirim pesan..." : "Kirim pesan"}
      </button>
    </form>
  )
}
