import "server-only"

import nodemailer from "nodemailer"
import { z } from "zod"

export type ChannelDeliveryStatus =
  | "sent"
  | "failed"
  | "skipped"
  | "not_configured"

export type ContactDeliveryResult = {
  emailStatus: ChannelDeliveryStatus
  whatsappStatus: ChannelDeliveryStatus
  emailError: string | null
  whatsappError: string | null
  hasAnyConfiguredChannel: boolean
  hasAnySuccessfulDelivery: boolean
}

export type ContactNotificationPayload = {
  messageId: string
  name: string
  email: string
  phone: string | null
  subject: string
  message: string
  submittedAt: string
  companyName: string
  companyEmail: string | null
  companyWhatsapp: string | null
  siteUrl: URL | null
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}

function sanitizeHeaderLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim()
}

function parseEmailList(raw: string | undefined, fallback: string | null): string[] {
  const source = raw?.trim() ? raw : (fallback ?? "")
  const candidates = source
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)

  return candidates.filter((item) => z.email().safeParse(item).success)
}

export function normalizeWhatsAppDigits(raw: string | null | undefined): string | null {
  if (!raw) return null
  let digits = raw.replace(/\D/g, "")
  if (digits.startsWith("0")) {
    digits = `62${digits.slice(1)}`
  } else if (digits.startsWith("8")) {
    digits = `62${digits}`
  }

  if (digits.length < 8 || digits.length > 15) {
    return null
  }
  return digits
}

function parseWhatsAppList(
  raw: string | undefined,
  fallback: string | null
): string[] {
  const source = raw?.trim() ? raw : (fallback ?? "")
  const seen = new Set<string>()
  for (const part of source.split(",")) {
    const normalized = normalizeWhatsAppDigits(part.trim())
    if (normalized) {
      seen.add(normalized)
    }
  }
  return Array.from(seen)
}

function getEnabledChannels(): { email: boolean; whatsapp: boolean } {
  const raw = process.env.CONTACT_NOTIFY_CHANNELS?.trim()
  if (!raw) {
    return { email: true, whatsapp: true }
  }

  const tokens = new Set(
    raw
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean)
  )

  return {
    email: tokens.has("email"),
    whatsapp: tokens.has("whatsapp"),
  }
}

function buildInboxUrl(siteUrl: URL | null, messageId: string): string | null {
  if (!siteUrl) return null
  return new URL(`/staffcthi/pesan/${messageId}`, siteUrl).toString()
}

function buildEmailContent(payload: ContactNotificationPayload) {
  const company = sanitizeHeaderLine(payload.companyName || "CompCTHI")
  const inboxUrl = buildInboxUrl(payload.siteUrl, payload.messageId)
  const formattedDate = new Date(payload.submittedAt).toLocaleString("id-ID", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  })

  const subject = `[Kontak ${company}] ${sanitizeHeaderLine(payload.subject)}`
  const phoneDisplay = payload.phone || "-"

  const text = [
    `Pesan kontak baru diterima di ${company}`,
    `Waktu: ${formattedDate} WIB`,
    "",
    `Nama: ${payload.name}`,
    `Email: ${payload.email}`,
    `Telepon/WhatsApp: ${phoneDisplay}`,
    `Subjek: ${payload.subject}`,
    "",
    "Isi Pesan:",
    payload.message,
    ...(inboxUrl ? ["", `Buka di Inbox Admin: ${inboxUrl}`] : []),
  ].join("\n")

  const html = `<!doctype html>
<html lang="id">
  <body style="margin:0;padding:24px;background-color:#f8faf8;font-family:Arial,Helvetica,sans-serif;color:#0f1f14;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2eae3;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="padding:20px 24px;background:#14532d;color:#ffffff;">
          <p style="margin:0 0 4px;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#bbf7d0;">Notifikasi Formulir Kontak</p>
          <h1 style="margin:0;font-size:20px;line-height:1.3;">${escapeHtml(company)}</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          <p style="margin:0 0 16px;font-size:14px;color:#4b6353;">Ada pesan baru masuk melalui halaman Kontak pada ${escapeHtml(formattedDate)} WIB.</p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin-bottom:20px;font-size:14px;">
            <tr>
              <td style="padding:8px 0;width:140px;color:#4b6353;vertical-align:top;">Nama</td>
              <td style="padding:8px 0;font-weight:600;">${escapeHtml(payload.name)}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#4b6353;vertical-align:top;">Email</td>
              <td style="padding:8px 0;"><a href="mailto:${escapeHtml(payload.email)}" style="color:#15803d;">${escapeHtml(payload.email)}</a></td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#4b6353;vertical-align:top;">Telepon / WA</td>
              <td style="padding:8px 0;">${escapeHtml(phoneDisplay)}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#4b6353;vertical-align:top;">Subjek</td>
              <td style="padding:8px 0;font-weight:600;">${escapeHtml(payload.subject)}</td>
            </tr>
          </table>
          <div style="padding:16px;border-radius:12px;background:#f0f5f1;border:1px solid #e2eae3;">
            <p style="margin:0 0 8px;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:#14532d;">Isi Pesan</p>
            <p style="margin:0;font-size:14px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(payload.message)}</p>
          </div>
          ${
            inboxUrl
              ? `<p style="margin:20px 0 0;"><a href="${escapeHtml(inboxUrl)}" style="display:inline-block;padding:10px 18px;background:#15803d;color:#ffffff;text-decoration:none;border-radius:999px;font-size:14px;font-weight:600;">Buka di Inbox Admin</a></p>`
              : ""
          }
        </td>
      </tr>
    </table>
  </body>
</html>`

  return { subject, text, html }
}

async function sendEmailNotification(
  payload: ContactNotificationPayload
): Promise<{ status: ChannelDeliveryStatus; error: string | null }> {
  const resendKey = process.env.RESEND_API_KEY?.trim()
  const smtpHost = process.env.SMTP_HOST?.trim()

  if (!resendKey && !smtpHost) {
    return { status: "not_configured", error: null }
  }

  const recipients = parseEmailList(
    process.env.CONTACT_NOTIFY_EMAIL,
    payload.companyEmail
  )
  if (recipients.length === 0) {
    return {
      status: "failed",
      error:
        "Email tujuan admin belum tersedia di CONTACT_NOTIFY_EMAIL atau Profil Company.",
    }
  }

  const { subject, text, html } = buildEmailContent(payload)

  if (resendKey) {
    const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim()
    if (!fromEmail) {
      return {
        status: "failed",
        error: "CONTACT_FROM_EMAIL wajib diisi untuk pengiriman via Resend.",
      }
    }

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: recipients,
          reply_to: payload.email,
          subject,
          html,
          text,
        }),
        signal: AbortSignal.timeout(10000),
      })

      if (!response.ok) {
        const errorText = await response.text().catch(() => "")
        return {
          status: "failed",
          error: `Resend HTTP ${response.status}: ${errorText.slice(0, 200)}`,
        }
      }

      return { status: "sent", error: null }
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error)
      return { status: "failed", error: `Resend error: ${msg}` }
    }
  }

  // SMTP transport via nodemailer
  const smtpPort = Number.parseInt(process.env.SMTP_PORT?.trim() || "587", 10)
  const smtpSecure =
    process.env.SMTP_SECURE?.trim().toLowerCase() === "true" || smtpPort === 465
  const smtpUser = process.env.SMTP_USER?.trim()
  const smtpPass = process.env.SMTP_PASS?.trim()
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    process.env.SMTP_FROM?.trim() ||
    smtpUser

  if (!fromEmail) {
    return {
      status: "failed",
      error: "CONTACT_FROM_EMAIL atau SMTP_USER wajib diisi untuk SMTP.",
    }
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number.isFinite(smtpPort) ? smtpPort : 587,
      secure: smtpSecure,
      ...(smtpUser && smtpPass
        ? { auth: { user: smtpUser, pass: smtpPass } }
        : {}),
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 10000,
    })

    await transporter.sendMail({
      from: fromEmail,
      to: recipients.join(", "),
      replyTo: payload.email,
      subject,
      text,
      html,
    })

    return { status: "sent", error: null }
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)
    return { status: "failed", error: `SMTP error: ${msg}` }
  }
}

function sanitizeTemplateParam(value: string, maxLength: number): string {
  // Meta WhatsApp Cloud API rejects template text parameters containing newlines, tabs, or >4 consecutive spaces.
  const cleaned = value
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim()

  if (!cleaned) return "-"
  if (cleaned.length <= maxLength) return cleaned
  return `${cleaned.slice(0, Math.max(1, maxLength - 3))}...`
}

function buildWhatsAppTextBody(payload: ContactNotificationPayload): string {
  const company = payload.companyName || "CompCTHI"
  const inboxUrl = buildInboxUrl(payload.siteUrl, payload.messageId)
  const previewMessage =
    payload.message.length > 1200
      ? `${payload.message.slice(0, 1197)}...`
      : payload.message

  return [
    `*Pesan Kontak Baru - ${company}*`,
    "",
    `Nama: ${payload.name}`,
    `Email: ${payload.email}`,
    `Telepon/WA: ${payload.phone || "-"}`,
    `Subjek: ${payload.subject}`,
    "",
    "Pesan:",
    previewMessage,
    ...(inboxUrl ? ["", `Inbox Admin: ${inboxUrl}`] : []),
  ].join("\n")
}

async function sendMetaWhatsAppNotification(
  payload: ContactNotificationPayload
): Promise<{ status: ChannelDeliveryStatus; error: string | null }> {
  const accessToken = process.env.META_WHATSAPP_ACCESS_TOKEN?.trim()
  const phoneNumberId = process.env.META_WHATSAPP_PHONE_NUMBER_ID?.trim()

  if (!accessToken || !phoneNumberId) {
    return { status: "not_configured", error: null }
  }

  const recipients = parseWhatsAppList(
    process.env.META_WHATSAPP_TO,
    payload.companyWhatsapp
  )
  if (recipients.length === 0) {
    return {
      status: "failed",
      error:
        "Nomor WhatsApp admin belum tersedia di META_WHATSAPP_TO atau Profil Company.",
    }
  }

  const apiVersion =
    process.env.META_WHATSAPP_API_VERSION?.trim() || "v22.0"
  const templateName = process.env.META_WHATSAPP_TEMPLATE_NAME?.trim()
  const templateLang =
    process.env.META_WHATSAPP_TEMPLATE_LANG?.trim() || "id"
  const templateParamMode =
    process.env.META_WHATSAPP_TEMPLATE_PARAMS?.trim().toLowerCase() || "fields"

  const endpoint = `https://graph.facebook.com/${encodeURIComponent(apiVersion)}/${encodeURIComponent(phoneNumberId)}/messages`

  const buildBody = (to: string) => {
    if (templateName) {
      let bodyParameters: Array<{ type: "text"; text: string }> = []
      if (templateParamMode === "summary") {
        const summary = `${payload.name} (${payload.email}${payload.phone ? `, ${payload.phone}` : ""}) | ${payload.subject}: ${payload.message}`
        bodyParameters = [
          { type: "text", text: sanitizeTemplateParam(summary, 900) },
        ]
      } else if (templateParamMode !== "none") {
        bodyParameters = [
          { type: "text", text: sanitizeTemplateParam(payload.name, 100) },
          { type: "text", text: sanitizeTemplateParam(payload.email, 120) },
          {
            type: "text",
            text: sanitizeTemplateParam(payload.phone || "-", 40),
          },
          { type: "text", text: sanitizeTemplateParam(payload.subject, 120) },
          { type: "text", text: sanitizeTemplateParam(payload.message, 500) },
        ]
      }

      return {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to,
        type: "template",
        template: {
          name: templateName,
          language: { code: templateLang },
          ...(bodyParameters.length > 0
            ? {
                components: [
                  {
                    type: "body",
                    parameters: bodyParameters,
                  },
                ],
              }
            : {}),
        },
      }
    }

    return {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type: "text",
      text: {
        preview_url: false,
        body: buildWhatsAppTextBody(payload),
      },
    }
  }

  const results = await Promise.all(
    recipients.map(async (to) => {
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(buildBody(to)),
          signal: AbortSignal.timeout(10000),
        })

        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as {
            error?: { message?: string; code?: number }
          } | null
          const detail =
            data?.error?.message ?? `HTTP ${response.status}`
          return { ok: false, error: detail }
        }

        return { ok: true, error: null }
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error)
        return { ok: false, error: msg }
      }
    })
  )

  const successCount = results.filter((item) => item.ok).length
  const errors = results
    .map((item) => item.error)
    .filter((item): item is string => Boolean(item))

  if (successCount > 0 && errors.length === 0) {
    return { status: "sent", error: null }
  }
  if (successCount > 0) {
    return {
      status: "sent",
      error: `Sebagian WhatsApp gagal: ${errors.join("; ")}`,
    }
  }

  return {
    status: "failed",
    error: `Meta WhatsApp error: ${errors.join("; ") || "Unknown error"}`,
  }
}

export async function dispatchAdminContactNotifications(
  payload: ContactNotificationPayload
): Promise<ContactDeliveryResult> {
  const enabled = getEnabledChannels()

  const [emailResult, whatsappResult] = await Promise.all([
    enabled.email
      ? sendEmailNotification(payload)
      : Promise.resolve({ status: "skipped" as const, error: null }),
    enabled.whatsapp
      ? sendMetaWhatsAppNotification(payload)
      : Promise.resolve({ status: "skipped" as const, error: null }),
  ])

  const hasAnyConfiguredChannel =
    emailResult.status === "sent" ||
    emailResult.status === "failed" ||
    whatsappResult.status === "sent" ||
    whatsappResult.status === "failed"

  const hasAnySuccessfulDelivery =
    emailResult.status === "sent" || whatsappResult.status === "sent"

  return {
    emailStatus: emailResult.status,
    whatsappStatus: whatsappResult.status,
    emailError: emailResult.error,
    whatsappError: whatsappResult.error,
    hasAnyConfiguredChannel,
    hasAnySuccessfulDelivery,
  }
}
