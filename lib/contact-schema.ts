import { z } from "zod"

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(120, "Nama maksimal 120 karakter."),
  email: z
    .string()
    .trim()
    .max(254, "Alamat email maksimal 254 karakter.")
    .pipe(z.email("Alamat email tidak valid.")),
  phone: z
    .string()
    .trim()
    .max(40, "Nomor telepon maksimal 40 karakter.")
    .refine(
      (value) => value === "" || /^\+?[0-9\s().-]{7,25}$/.test(value),
      "Format nomor telepon / WhatsApp tidak valid."
    ),
  subject: z
    .string()
    .trim()
    .min(3, "Subjek minimal 3 karakter.")
    .max(150, "Subjek maksimal 150 karakter."),
  message: z
    .string()
    .trim()
    .min(10, "Pesan minimal 10 karakter.")
    .max(5000, "Pesan maksimal 5.000 karakter."),
})

export type ContactFormValues = z.infer<typeof contactFormSchema>
export type ContactFieldName = keyof ContactFormValues
export type ContactFieldErrors = Partial<Record<ContactFieldName, string>>

export type ContactActionErrorCode =
  | "validation"
  | "spam"
  | "rate_limit"
  | "duplicate"
  | "token_expired"
  | "server_error"
  | "delivery_error"

export type ContactActionState = {
  success?: boolean
  title?: string
  message?: string
  fieldErrors?: ContactFieldErrors
  code?: ContactActionErrorCode | "ok"
}
