"use server"

import {
  claimAcceptedAttempt,
  getClientIpAddress,
  hashIdentifier,
  recordAttempt,
  releaseClaimedAttempt,
  runContactAntiSpamChecks,
} from "@/lib/contact-antispam"
import { dispatchAdminContactNotifications } from "@/lib/contact-notifications"
import {
  contactFormSchema,
  type ContactActionState,
  type ContactFieldErrors,
  type ContactFieldName,
} from "@/lib/contact-schema"
import { getRequestSiteUrl } from "@/lib/site-server"
import { createSupabaseAdminClient } from "@/lib/supabase/admin"

export type { ContactActionState }

function isMissingColumnError(error: { code?: string; message?: string } | null) {
  if (!error) return false
  const code = error.code ?? ""
  const message = error.message?.toLowerCase() ?? ""
  return (
    code === "42703" ||
    code === "PGRST204" ||
    message.includes("column") ||
    message.includes("schema cache")
  )
}

function getStringField(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === "string" ? value : ""
}

export async function submitContactMessage(
  _previousState: ContactActionState,
  formData: FormData
): Promise<ContactActionState> {
  try {
    const supabase = createSupabaseAdminClient()

    const honeypot = getStringField(formData, "website")
    const formToken = getStringField(formData, "formToken")

    if (honeypot.trim().length > 0) {
      const ip = await getClientIpAddress()
      await recordAttempt({
        supabase,
        ipHash: hashIdentifier("ip", ip),
        emailHash: null,
        tokenNonce: null,
        outcome: "spam_blocked",
      })
      return {
        success: false,
        code: "spam",
        title: "Verifikasi keamanan gagal",
        message:
          "Pengiriman tidak valid terdeteksi. Silakan muat ulang halaman dan coba lagi.",
      }
    }

    const parsed = contactFormSchema.safeParse({
      name: getStringField(formData, "name"),
      email: getStringField(formData, "email"),
      phone: getStringField(formData, "phone"),
      subject: getStringField(formData, "subject"),
      message: getStringField(formData, "message"),
    })

    if (!parsed.success) {
      const fieldErrors: ContactFieldErrors = {}
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        if (
          typeof key === "string" &&
          ["name", "email", "phone", "subject", "message"].includes(key) &&
          !fieldErrors[key as ContactFieldName]
        ) {
          fieldErrors[key as ContactFieldName] = issue.message
        }
      }

      return {
        success: false,
        code: "validation",
        title: "Periksa kembali data formulir",
        message:
          parsed.error.issues[0]?.message ??
          "Mohon perbaiki kolom yang belum sesuai.",
        fieldErrors,
      }
    }

    const { name, email, phone, subject, message } = parsed.data
    const normalizedEmail = email.toLowerCase()

    const antiSpam = await runContactAntiSpamChecks({
      supabase,
      honeypot,
      formToken,
      name,
      email: normalizedEmail,
      subject,
      message,
    })

    if (!antiSpam.ok) {
      console.warn("Contact submission blocked by anti-spam", {
        code: antiSpam.code,
        reason: antiSpam.reason,
      })
      return {
        success: false,
        code: antiSpam.code,
        title: antiSpam.title,
        message: antiSpam.message,
      }
    }

    const claim = await claimAcceptedAttempt({
      supabase,
      ipHash: antiSpam.ipHash,
      emailHash: antiSpam.emailHash,
      tokenNonce: antiSpam.tokenNonce,
      contentHash: antiSpam.contentHash,
    })

    if (!claim.ok) {
      return {
        success: false,
        code: "token_expired",
        title: "Sesi formulir telah digunakan",
        message:
          "Token pengiriman sudah dipakai. Sesi telah diperbarui, silakan kirim kembali pesan Anda.",
      }
    }

    let insertedMessage:
      | { id: string; created_at: string }
      | null = null

    const primaryInsert = await supabase
      .from("contact_messages")
      .insert({
        name,
        email: normalizedEmail,
        phone: phone || null,
        subject,
        message,
        sender_ip_hash: antiSpam.ipHash,
        content_hash: antiSpam.contentHash,
      })
      .select("id, created_at")
      .single()

    if (primaryInsert.error) {
      if (isMissingColumnError(primaryInsert.error)) {
        console.warn(
          "Extended contact_messages columns not found; falling back to legacy insert. Apply latest SQL migration."
        )
        const legacyInsert = await supabase
          .from("contact_messages")
          .insert({
            name,
            email: normalizedEmail,
            phone: phone || null,
            subject,
            message,
          })
          .select("id, created_at")
          .single()

        if (legacyInsert.error || !legacyInsert.data) {
          await releaseClaimedAttempt({
            supabase,
            attemptId: claim.attemptId,
            tokenNonce: antiSpam.tokenNonce,
            contentHash: antiSpam.contentHash,
          })
          console.error(
            "Failed to save contact message (legacy insert)",
            legacyInsert.error
          )
          return {
            success: false,
            code: "server_error",
            title: "Pesan gagal dikirim",
            message:
              "Terjadi gangguan saat menyimpan pesan Anda. Silakan coba kembali beberapa saat lagi.",
          }
        }
        insertedMessage = legacyInsert.data
      } else {
        await releaseClaimedAttempt({
          supabase,
          attemptId: claim.attemptId,
          tokenNonce: antiSpam.tokenNonce,
          contentHash: antiSpam.contentHash,
        })
        console.error("Failed to save contact message", primaryInsert.error)
        return {
          success: false,
          code: "server_error",
          title: "Pesan gagal dikirim",
          message:
            "Terjadi gangguan saat menyimpan pesan Anda. Silakan coba kembali beberapa saat lagi.",
        }
      }
    } else {
      insertedMessage = primaryInsert.data
    }

    const [{ data: company }, siteUrl] = await Promise.all([
      supabase
        .from("company_profile")
        .select("name,email,whatsapp")
        .eq("id", 1)
        .maybeSingle(),
      getRequestSiteUrl(),
    ])

    const delivery = await dispatchAdminContactNotifications({
      messageId: insertedMessage.id,
      name,
      email: normalizedEmail,
      phone: phone || null,
      subject,
      message,
      submittedAt: insertedMessage.created_at,
      companyName: company?.name || "CompCTHI",
      companyEmail: company?.email ?? null,
      companyWhatsapp: company?.whatsapp ?? null,
      siteUrl,
    })

    const notificationErrors = [
      delivery.emailError,
      delivery.whatsappError,
    ].filter((item): item is string => Boolean(item))

    if (notificationErrors.length > 0) {
      console.error("Admin notification delivery issue", {
        messageId: insertedMessage.id,
        emailStatus: delivery.emailStatus,
        whatsappStatus: delivery.whatsappStatus,
        errors: notificationErrors,
      })
    }

    const strictDelivery =
      process.env.CONTACT_STRICT_DELIVERY?.trim().toLowerCase() === "true"

    if (
      strictDelivery &&
      delivery.hasAnyConfiguredChannel &&
      !delivery.hasAnySuccessfulDelivery
    ) {
      await supabase
        .from("contact_messages")
        .delete()
        .eq("id", insertedMessage.id)

      return {
        success: false,
        code: "delivery_error",
        title: "Gagal meneruskan pesan ke admin",
        message:
          "Notifikasi ke email/WhatsApp admin gagal terkirim. Silakan coba lagi beberapa saat atau hubungi kami lewat saluran resmi.",
      }
    }

    const { error: statusUpdateError } = await supabase
      .from("contact_messages")
      .update({
        email_notification_status: delivery.emailStatus,
        whatsapp_notification_status: delivery.whatsappStatus,
        notification_error: notificationErrors.length
          ? notificationErrors.join(" | ").slice(0, 1000)
          : null,
        notified_at: delivery.hasAnySuccessfulDelivery
          ? new Date().toISOString()
          : null,
      })
      .eq("id", insertedMessage.id)

    if (statusUpdateError && !isMissingColumnError(statusUpdateError)) {
      console.warn(
        "Failed to store contact delivery status",
        statusUpdateError.message
      )
    }

    return {
      success: true,
      code: "ok",
      title: "Pesan berhasil dikirim",
      message:
        "Terima kasih telah menghubungi kami. Pesan Anda telah kami terima dan akan segera ditinjau oleh tim CTHI.",
    }
  } catch (error) {
    console.error("Unexpected error in submitContactMessage", error)
    return {
      success: false,
      code: "server_error",
      title: "Pesan gagal dikirim",
      message:
        "Terjadi kesalahan tak terduga di server. Silakan coba kembali beberapa saat lagi.",
    }
  }
}
