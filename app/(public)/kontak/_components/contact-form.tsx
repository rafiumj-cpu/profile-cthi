"use client"

import { useCallback, useEffect, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Send,
  ShieldAlert,
  X,
} from "lucide-react"
import { useForm, type FieldErrors } from "react-hook-form"

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import {
  FloatingToast,
  type ToastNotificationData,
} from "@/components/ui/floating-toast"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  contactFormSchema,
  type ContactActionState,
  type ContactFieldName,
  type ContactFormValues,
} from "@/lib/contact-schema"
import { cn } from "@/lib/utils"

import { submitContactMessage } from "../actions"

const inputClass =
  "h-9 rounded-lg border-border bg-bg px-3 text-sm text-text transition focus-visible:border-primary focus-visible:ring-ring/25 aria-invalid:border-destructive aria-invalid:ring-destructive/20 sm:h-10 sm:rounded-xl sm:px-3.5"

export function ContactForm() {
  const [honeypot, setHoneypot] = useState("")
  const [formToken, setFormToken] = useState("")
  const [feedback, setFeedback] = useState<ContactActionState | null>(null)
  const [toast, setToast] = useState<ToastNotificationData | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    },
  })

  const dismissToast = useCallback(() => {
    setToast(null)
  }, [])

  const showToast = useCallback(
    (variant: "success" | "error", title: string, message: string) => {
      setToast({
        id: `${Date.now()}-${Math.random()}`,
        variant,
        title,
        message,
      })
    },
    []
  )

  const fetchToken = useCallback(async () => {
    try {
      const response = await fetch("/api/contact/token", {
        cache: "no-store",
      })
      if (!response.ok) return ""
      const data = (await response.json()) as { token?: string }
      return typeof data.token === "string" ? data.token : ""
    } catch {
      return ""
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    void fetchToken().then((nextToken) => {
      if (!cancelled && nextToken) {
        setFormToken(nextToken)
      }
    })
    return () => {
      cancelled = true
    }
  }, [fetchToken])

  const onValidSubmit = async (values: ContactFormValues) => {
    setFeedback(null)

    let activeToken = formToken
    if (!activeToken) {
      activeToken = await fetchToken()
      if (activeToken) {
        setFormToken(activeToken)
      }
    }

    const formData = new FormData()
    formData.set("name", values.name)
    formData.set("email", values.email)
    formData.set("phone", values.phone)
    formData.set("subject", values.subject)
    formData.set("message", values.message)
    formData.set("website", honeypot)
    formData.set("formToken", activeToken)

    try {
      const result = await submitContactMessage({}, formData)

      if (result.fieldErrors) {
        const fieldOrder: ContactFieldName[] = [
          "name",
          "email",
          "phone",
          "subject",
          "message",
        ]
        let focusedFirst = false
        for (const fieldName of fieldOrder) {
          const message = result.fieldErrors[fieldName]
          if (message) {
            setError(fieldName, { type: "server", message })
            if (!focusedFirst) {
              setFocus(fieldName)
              focusedFirst = true
            }
          }
        }
      }

      if (result.success) {
        reset()
        setHoneypot("")
        const title = result.title ?? "Pesan berhasil dikirim"
        const message =
          result.message ??
          "Pesan Anda berhasil dikirim. Terima kasih telah menghubungi kami."
        setFeedback({ success: true, title, message, code: "ok" })
        showToast("success", title, message)
        void fetchToken().then((nextToken) => {
          if (nextToken) setFormToken(nextToken)
        })
        return
      }

      const title = result.title ?? "Pesan gagal dikirim"
      const message =
        result.message ?? "Pesan belum dapat dikirim. Silakan coba kembali."
      setFeedback({
        success: false,
        title,
        message,
        code: result.code,
      })
      showToast("error", title, message)

      if (result.code === "token_expired") {
        void fetchToken().then((nextToken) => {
          if (nextToken) setFormToken(nextToken)
        })
      }
    } catch {
      const title = "Koneksi bermasalah"
      const message =
        "Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba kirim kembali."
      setFeedback({
        success: false,
        title,
        message,
        code: "server_error",
      })
      showToast("error", title, message)
    }
  }

  const onInvalidSubmit = (formErrors: FieldErrors<ContactFormValues>) => {
    const fieldOrder: ContactFieldName[] = [
      "name",
      "email",
      "phone",
      "subject",
      "message",
    ]
    const firstInvalidField = fieldOrder.find((field) => formErrors[field])
    if (firstInvalidField) {
      setFocus(firstInvalidField)
    }
    const firstMessage =
      (firstInvalidField && formErrors[firstInvalidField]?.message) ||
      "Mohon lengkapi kolom wajib dengan format yang benar."
    const title = "Periksa kembali data formulir"
    setFeedback({
      success: false,
      code: "validation",
      title,
      message: firstMessage,
    })
    showToast("error", title, firstMessage)
  }

  const isSecurityBlocked =
    feedback?.code === "spam" ||
    feedback?.code === "rate_limit" ||
    feedback?.code === "duplicate"

  return (
    <>
      <form
        className="space-y-3.5 sm:space-y-4"
        noValidate
        onSubmit={(event) => {
          void handleSubmit(onValidSubmit, onInvalidSubmit)(event)
        }}
      >
        <FieldGroup className="gap-3 sm:gap-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <Field className="gap-1.5" data-invalid={Boolean(errors.name)}>
              <FieldLabel
                className="text-xs font-medium text-text sm:text-sm"
                htmlFor="contact-name"
              >
                Nama lengkap
              </FieldLabel>
              <Input
                aria-describedby={errors.name ? "contact-name-error" : undefined}
                aria-invalid={Boolean(errors.name)}
                autoComplete="name"
                className={inputClass}
                id="contact-name"
                maxLength={120}
                placeholder="Nama Anda"
                {...register("name")}
              />
              <FieldError
                className="text-xs"
                errors={[errors.name]}
                id="contact-name-error"
              />
            </Field>
            <Field className="gap-1.5" data-invalid={Boolean(errors.email)}>
              <FieldLabel
                className="text-xs font-medium text-text sm:text-sm"
                htmlFor="contact-email"
              >
                Email
              </FieldLabel>
              <Input
                aria-describedby={
                  errors.email ? "contact-email-error" : undefined
                }
                aria-invalid={Boolean(errors.email)}
                autoComplete="email"
                className={inputClass}
                id="contact-email"
                maxLength={254}
                placeholder="nama@contoh.com"
                type="email"
                {...register("email")}
              />
              <FieldError
                className="text-xs"
                errors={[errors.email]}
                id="contact-email-error"
              />
            </Field>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            <Field className="gap-1.5" data-invalid={Boolean(errors.phone)}>
              <FieldLabel
                className="text-xs font-medium text-text sm:text-sm"
                htmlFor="contact-phone"
              >
                Telepon / WhatsApp (opsional)
              </FieldLabel>
              <Input
                aria-describedby={
                  errors.phone ? "contact-phone-error" : undefined
                }
                aria-invalid={Boolean(errors.phone)}
                autoComplete="tel"
                className={inputClass}
                id="contact-phone"
                maxLength={40}
                placeholder="08xxxxxxxxxx"
                type="tel"
                {...register("phone")}
              />
              <FieldError
                className="text-xs"
                errors={[errors.phone]}
                id="contact-phone-error"
              />
            </Field>
            <Field className="gap-1.5" data-invalid={Boolean(errors.subject)}>
              <FieldLabel
                className="text-xs font-medium text-text sm:text-sm"
                htmlFor="contact-subject"
              >
                Subjek
              </FieldLabel>
              <Input
                aria-describedby={
                  errors.subject ? "contact-subject-error" : undefined
                }
                aria-invalid={Boolean(errors.subject)}
                className={inputClass}
                id="contact-subject"
                maxLength={150}
                placeholder="Konsultasi budidaya"
                {...register("subject")}
              />
              <FieldError
                className="text-xs"
                errors={[errors.subject]}
                id="contact-subject-error"
              />
            </Field>
          </div>

          <Field className="gap-1.5" data-invalid={Boolean(errors.message)}>
            <FieldLabel
              className="text-xs font-medium text-text sm:text-sm"
              htmlFor="contact-message"
            >
              Pesan
            </FieldLabel>
            <Textarea
              aria-describedby={
                errors.message ? "contact-message-error" : undefined
              }
              aria-invalid={Boolean(errors.message)}
              className="min-h-20 rounded-lg border-border bg-bg px-3 py-2 text-sm text-text transition focus-visible:border-primary focus-visible:ring-ring/25 aria-invalid:border-destructive aria-invalid:ring-destructive/20 sm:min-h-24 sm:rounded-xl sm:px-3.5 sm:py-2.5"
              id="contact-message"
              maxLength={5000}
              placeholder="Tuliskan pertanyaan, kondisi lahan, atau detail kerja sama..."
              rows={3}
              {...register("message")}
            />
            <FieldError
              className="text-xs"
              errors={[errors.message]}
              id="contact-message-error"
            />
          </Field>
        </FieldGroup>

        {/* Honeypot anti-spam field hidden from real visitors */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[10000px] size-px overflow-hidden opacity-0"
        >
          <label htmlFor="contact-website">Website</label>
          <input
            autoComplete="new-password"
            data-1p-ignore="true"
            data-lpignore="true"
            id="contact-website"
            name="website"
            onChange={(event) => setHoneypot(event.target.value)}
            tabIndex={-1}
            value={honeypot}
          />
        </div>

        {feedback?.message ? (
          <div
            aria-live={feedback.success ? "polite" : "assertive"}
            className={cn(
              "flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm",
              feedback.success
                ? "border-primary/35 bg-primary-soft text-primary-soft-foreground"
                : "border-destructive/35 bg-destructive/10 text-destructive"
            )}
            role={feedback.success ? "status" : "alert"}
          >
            <span className="mt-0.5 shrink-0">
              {feedback.success ? (
                <CheckCircle2 aria-hidden="true" size={18} />
              ) : isSecurityBlocked ? (
                <ShieldAlert aria-hidden="true" size={18} />
              ) : (
                <AlertCircle aria-hidden="true" size={18} />
              )}
            </span>
            <div className="min-w-0 flex-1 space-y-0.5">
              {feedback.title ? (
                <p className="font-semibold">{feedback.title}</p>
              ) : null}
              <p className="text-xs leading-relaxed opacity-95 sm:text-sm">
                {feedback.message}
              </p>
            </div>
            <button
              aria-label="Tutup pesan status"
              className="shrink-0 cursor-pointer rounded-lg p-1 opacity-75 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
              onClick={() => setFeedback(null)}
              type="button"
            >
              <X aria-hidden="true" size={16} />
            </button>
          </div>
        ) : null}

        <button
          aria-busy={isSubmitting}
          className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-60 sm:min-h-11 sm:w-auto sm:gap-2.5 sm:px-7 sm:py-2.5"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? (
            <Loader2 aria-hidden="true" className="animate-spin" size={16} />
          ) : (
            <Send aria-hidden="true" size={16} />
          )}
          {isSubmitting ? "Mengirim pesan..." : "Kirim pesan"}
        </button>
      </form>

      <FloatingToast onDismiss={dismissToast} toast={toast} />
    </>
  )
}
