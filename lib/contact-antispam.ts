import "server-only"

import crypto from "node:crypto"
import { headers } from "next/headers"

import type { createSupabaseAdminClient } from "@/lib/supabase/admin"

const MIN_FILL_TIME_MS = 2500
const MAX_FORM_AGE_MS = 12 * 60 * 60 * 1000 // 12 hours
const RATE_WINDOW_SHORT_MS = 15 * 60 * 1000 // 15 minutes
const RATE_WINDOW_DAILY_MS = 24 * 60 * 60 * 1000 // 24 hours
const DUPLICATE_WINDOW_MS = 30 * 60 * 1000 // 30 minutes

const MAX_ACCEPTED_PER_IP_SHORT = 5
const MAX_ACCEPTED_PER_IP_DAILY = 12
const MAX_BLOCKED_PER_IP_SHORT = 10
const MAX_ACCEPTED_PER_EMAIL_SHORT = 3
const MAX_ACCEPTED_PER_EMAIL_DAILY = 6

const MAX_IN_MEMORY_ENTRIES = 2000

const fallbackProcessSecret = crypto.randomBytes(32).toString("hex")

type InMemoryRecord = {
  timestamps: number[]
}

const memoryIpAccepted = new Map<string, InMemoryRecord>()
const memoryIpBlocked = new Map<string, InMemoryRecord>()
const memoryEmailAccepted = new Map<string, InMemoryRecord>()
const memoryUsedNonces = new Map<string, number>()
const memoryRecentContents = new Map<string, number>()

type AdminClient = ReturnType<typeof createSupabaseAdminClient>

export type AntiSpamFailureCode =
  | "spam"
  | "rate_limit"
  | "duplicate"
  | "token_expired"

export type AntiSpamCheckResult =
  | {
      ok: true
      ipHash: string
      emailHash: string
      contentHash: string
      tokenNonce: string
    }
  | {
      ok: false
      code: AntiSpamFailureCode
      title: string
      message: string
      reason: string
    }

function getSigningSecret(): Buffer {
  const explicitSecret = process.env.CONTACT_FORM_SECRET?.trim()
  if (explicitSecret) {
    return crypto
      .createHmac("sha256", "compcthi-contact-secret-v1")
      .update(explicitSecret)
      .digest()
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (serviceRoleKey) {
    return crypto
      .createHmac("sha256", "compcthi-contact-derived-v1")
      .update(serviceRoleKey)
      .digest()
  }

  return crypto
    .createHmac("sha256", "compcthi-contact-ephemeral-v1")
    .update(fallbackProcessSecret)
    .digest()
}

export function hashIdentifier(namespace: string, value: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(`${namespace}:${value}`)
    .digest("hex")
}

export function hashContactContent(input: {
  email: string
  subject: string
  message: string
}): string {
  const normalized = [
    input.email.trim().toLowerCase(),
    input.subject.trim().replace(/\s+/g, " ").toLowerCase(),
    input.message.trim().replace(/\s+/g, " ").toLowerCase(),
  ].join("\n")

  return crypto.createHash("sha256").update(normalized).digest("hex")
}

export function createContactFormToken(now = Date.now()): string {
  const nonce = crypto.randomBytes(12).toString("base64url")
  const payload = `${now}.${nonce}`
  const signature = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url")

  return `${payload}.${signature}`
}

export function verifyContactFormToken(
  token: string,
  now = Date.now()
):
  | { ok: true; iat: number; nonce: string }
  | { ok: false; reason: "invalid" | "expired" | "too_fast" | "replayed" } {
  const trimmed = token.trim()
  if (!trimmed || trimmed.length > 200) {
    return { ok: false, reason: "invalid" }
  }

  const parts = trimmed.split(".")
  if (parts.length !== 3) {
    return { ok: false, reason: "invalid" }
  }

  const [iatRaw, nonce, sig] = parts
  if (
    !/^\d{10,16}$/.test(iatRaw) ||
    !/^[A-Za-z0-9_-]{8,64}$/.test(nonce) ||
    !/^[A-Za-z0-9_-]{16,128}$/.test(sig)
  ) {
    return { ok: false, reason: "invalid" }
  }

  const payload = `${iatRaw}.${nonce}`
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url")

  const providedBuf = Buffer.from(sig)
  const expectedBuf = Buffer.from(expectedSig)
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return { ok: false, reason: "invalid" }
  }

  const iat = Number.parseInt(iatRaw, 10)
  const elapsed = now - iat
  if (!Number.isFinite(iat) || elapsed < -5000 || elapsed > MAX_FORM_AGE_MS) {
    return { ok: false, reason: "expired" }
  }

  if (elapsed < MIN_FILL_TIME_MS) {
    return { ok: false, reason: "too_fast" }
  }

  const usedAt = memoryUsedNonces.get(nonce)
  if (usedAt && now - usedAt < MAX_FORM_AGE_MS) {
    return { ok: false, reason: "replayed" }
  }

  return { ok: true, iat, nonce }
}

export async function getClientIpAddress(): Promise<string> {
  try {
    const headerStore = await headers()
    const candidates = [
      headerStore.get("x-vercel-forwarded-for"),
      headerStore.get("cf-connecting-ip"),
      headerStore.get("x-forwarded-for"),
      headerStore.get("x-real-ip"),
    ]

    for (const raw of candidates) {
      if (!raw) continue
      const first = raw.split(",")[0]?.trim()
      if (first && first.length <= 100) {
        return first
      }
    }
  } catch (error) {
    console.warn("Unable to read request headers for client IP", error)
  }

  return "unknown"
}

export function detectSpamContent(input: {
  name: string
  subject: string
  message: string
  honeypot: string
}): string | null {
  if (input.honeypot.trim().length > 0) {
    return "honeypot_filled"
  }

  if (/(?:https?:\/\/|www\.)\S+/i.test(input.name)) {
    return "url_in_name"
  }

  const combinedText = `${input.subject}\n${input.message}`
  const urls = combinedText.match(/(?:https?:\/\/|www\.)\S+/gi) ?? []
  if (urls.length > 2) {
    return "too_many_links"
  }

  if (
    /<\s*(?:script|iframe|object|embed)\b|<a\s+href\s*=|\[url=/i.test(
      combinedText
    )
  ) {
    return "markup_injection"
  }

  if (/(.)\1{14,}/.test(combinedText)) {
    return "repeated_character_flood"
  }

  return null
}

function pruneMapTimestamps(
  store: Map<string, InMemoryRecord>,
  key: string,
  windowMs: number,
  now: number
): number[] {
  const existing = store.get(key)?.timestamps ?? []
  const active = existing.filter((ts) => now - ts < windowMs)
  if (active.length === 0) {
    store.delete(key)
  } else {
    store.set(key, { timestamps: active })
  }
  return active
}

function pushMapTimestamp(
  store: Map<string, InMemoryRecord>,
  key: string,
  windowMs: number,
  now: number
) {
  if (store.size > MAX_IN_MEMORY_ENTRIES) {
    store.clear()
  }
  const active = pruneMapTimestamps(store, key, windowMs, now)
  active.push(now)
  store.set(key, { timestamps: active })
}

function isMissingSchemaError(error: { code?: string; message?: string } | null) {
  if (!error) return false
  const code = error.code ?? ""
  const msg = error.message?.toLowerCase() ?? ""
  return (
    code === "42P01" ||
    code === "42703" ||
    code === "PGRST204" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("schema cache")
  )
}

export async function runContactAntiSpamChecks(params: {
  supabase: AdminClient
  honeypot: string
  formToken: string
  name: string
  email: string
  subject: string
  message: string
}): Promise<AntiSpamCheckResult> {
  const now = Date.now()
  const ip = await getClientIpAddress()
  const ipHash = hashIdentifier("ip", ip)
  const normalizedEmail = params.email.trim().toLowerCase()
  const emailHash = hashIdentifier("email", normalizedEmail)
  const contentHash = hashContactContent({
    email: normalizedEmail,
    subject: params.subject,
    message: params.message,
  })

  const spamReason = detectSpamContent({
    name: params.name,
    subject: params.subject,
    message: params.message,
    honeypot: params.honeypot,
  })
  if (spamReason) {
    await recordAttempt({
      supabase: params.supabase,
      ipHash,
      emailHash,
      tokenNonce: null,
      outcome: "spam_blocked",
      now,
    })
    return {
      ok: false,
      code: "spam",
      title: "Pesan ditolak filter keamanan",
      message:
        "Pesan terdeteksi menyerupai spam (tautan berlebih atau format tidak wajar). Hapus tautan yang tidak diperlukan lalu coba lagi.",
      reason: spamReason,
    }
  }

  const tokenCheck = verifyContactFormToken(params.formToken, now)
  if (!tokenCheck.ok) {
    if (tokenCheck.reason === "too_fast") {
      await recordAttempt({
        supabase: params.supabase,
        ipHash,
        emailHash,
        tokenNonce: null,
        outcome: "spam_blocked",
        now,
      })
      return {
        ok: false,
        code: "spam",
        title: "Pengiriman terlalu cepat",
        message:
          "Mohon tunggu beberapa detik sebelum mengirim pesan agar verifikasi keamanan dapat diproses.",
        reason: "submitted_too_fast",
      }
    }

    if (tokenCheck.reason === "replayed") {
      await recordAttempt({
        supabase: params.supabase,
        ipHash,
        emailHash,
        tokenNonce: null,
        outcome: "rate_limited",
        now,
      })
      return {
        ok: false,
        code: "token_expired",
        title: "Sesi formulir telah digunakan",
        message:
          "Token pengiriman sudah dipakai. Formulir telah diperbarui, silakan kirim ulang pesan Anda.",
        reason: "token_replayed",
      }
    }

    return {
      ok: false,
      code: "token_expired",
      title: "Sesi formulir kedaluwarsa",
      message:
        "Sesi formulir tidak valid atau sudah kedaluwarsa. Kami telah memperbarui sesi, silakan klik kirim kembali.",
      reason: `token_${tokenCheck.reason}`,
    }
  }

  const dbCheck = await checkDbRateLimitAndDuplicates({
    supabase: params.supabase,
    ipHash,
    emailHash,
    normalizedEmail,
    subject: params.subject,
    message: params.message,
    contentHash,
    tokenNonce: tokenCheck.nonce,
    now,
  })

  if (!dbCheck.ok) {
    if (dbCheck.code === "rate_limit") {
      await recordAttempt({
        supabase: params.supabase,
        ipHash,
        emailHash,
        tokenNonce: tokenCheck.nonce,
        outcome: "rate_limited",
        now,
      })
    }
    return dbCheck
  }

  return {
    ok: true,
    ipHash,
    emailHash,
    contentHash,
    tokenNonce: tokenCheck.nonce,
  }
}

async function checkDbRateLimitAndDuplicates(params: {
  supabase: AdminClient
  ipHash: string
  emailHash: string
  normalizedEmail: string
  subject: string
  message: string
  contentHash: string
  tokenNonce: string
  now: number
}): Promise<
  | { ok: true }
  | {
      ok: false
      code: AntiSpamFailureCode
      title: string
      message: string
      reason: string
    }
> {
  const shortAgoIso = new Date(params.now - RATE_WINDOW_SHORT_MS).toISOString()
  const dayAgoIso = new Date(params.now - RATE_WINDOW_DAILY_MS).toISOString()
  const dupAgoIso = new Date(params.now - DUPLICATE_WINDOW_MS).toISOString()

  const [
    ipAcceptedShortRes,
    ipAcceptedDayRes,
    ipBlockedShortRes,
    emailAcceptedShortRes,
    emailAcceptedDayRes,
    nonceReplayRes,
    duplicateRes,
  ] = await Promise.all([
    params.supabase
      .from("contact_submission_attempts")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", params.ipHash)
      .eq("outcome", "accepted")
      .gte("created_at", shortAgoIso),
    params.supabase
      .from("contact_submission_attempts")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", params.ipHash)
      .eq("outcome", "accepted")
      .gte("created_at", dayAgoIso),
    params.supabase
      .from("contact_submission_attempts")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", params.ipHash)
      .in("outcome", ["spam_blocked", "rate_limited"])
      .gte("created_at", shortAgoIso),
    params.supabase
      .from("contact_submission_attempts")
      .select("id", { count: "exact", head: true })
      .eq("email_hash", params.emailHash)
      .eq("outcome", "accepted")
      .gte("created_at", shortAgoIso),
    params.supabase
      .from("contact_submission_attempts")
      .select("id", { count: "exact", head: true })
      .eq("email_hash", params.emailHash)
      .eq("outcome", "accepted")
      .gte("created_at", dayAgoIso),
    params.supabase
      .from("contact_submission_attempts")
      .select("id", { count: "exact", head: true })
      .eq("token_nonce", params.tokenNonce)
      .eq("outcome", "accepted")
      .limit(1),
    params.supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("content_hash", params.contentHash)
      .gte("created_at", dupAgoIso),
  ])

  const schemaNotReady =
    isMissingSchemaError(ipAcceptedShortRes.error) ||
    isMissingSchemaError(duplicateRes.error)

  if (schemaNotReady) {
    return checkMemoryAndLegacyFallback(params)
  }

  if (
    ipAcceptedShortRes.error ||
    ipAcceptedDayRes.error ||
    ipBlockedShortRes.error ||
    emailAcceptedShortRes.error ||
    emailAcceptedDayRes.error ||
    nonceReplayRes.error ||
    duplicateRes.error
  ) {
    console.warn("Anti-spam DB query failed, using fallback", {
      ipErr: ipAcceptedShortRes.error?.message,
      dupErr: duplicateRes.error?.message,
    })
    return checkMemoryAndLegacyFallback(params)
  }

  if ((nonceReplayRes.count ?? 0) > 0) {
    return {
      ok: false,
      code: "token_expired",
      title: "Sesi formulir telah digunakan",
      message:
        "Token pengiriman sudah dipakai. Sesi telah diperbarui, silakan coba kirim lagi.",
      reason: "nonce_replayed_db",
    }
  }

  if ((duplicateRes.count ?? 0) > 0) {
    return {
      ok: false,
      code: "duplicate",
      title: "Pesan serupa sudah diterima",
      message:
        "Pesan yang sama baru saja dikirim beberapa saat lalu. Tim kami akan segera menindaklanjutinya.",
      reason: "duplicate_content_db",
    }
  }

  if (
    (ipAcceptedShortRes.count ?? 0) >= MAX_ACCEPTED_PER_IP_SHORT ||
    (ipAcceptedDayRes.count ?? 0) >= MAX_ACCEPTED_PER_IP_DAILY ||
    (ipBlockedShortRes.count ?? 0) >= MAX_BLOCKED_PER_IP_SHORT ||
    (emailAcceptedShortRes.count ?? 0) >= MAX_ACCEPTED_PER_EMAIL_SHORT ||
    (emailAcceptedDayRes.count ?? 0) >= MAX_ACCEPTED_PER_EMAIL_DAILY
  ) {
    return {
      ok: false,
      code: "rate_limit",
      title: "Terlalu banyak pengiriman",
      message:
        "Anda telah mencapai batas pengiriman pesan sementara. Silakan tunggu beberapa menit atau hubungi kami melalui WhatsApp resmi.",
      reason: "rate_limit_db",
    }
  }

  return { ok: true }
}

async function checkMemoryAndLegacyFallback(params: {
  supabase: AdminClient
  ipHash: string
  emailHash: string
  normalizedEmail: string
  subject: string
  message: string
  contentHash: string
  now: number
}): Promise<
  | { ok: true }
  | {
      ok: false
      code: AntiSpamFailureCode
      title: string
      message: string
      reason: string
    }
> {
  const recentDupAt = memoryRecentContents.get(params.contentHash)
  if (recentDupAt && params.now - recentDupAt < DUPLICATE_WINDOW_MS) {
    return {
      ok: false,
      code: "duplicate",
      title: "Pesan serupa sudah diterima",
      message:
        "Pesan yang sama baru saja dikirim beberapa saat lalu. Tim kami akan segera menindaklanjutinya.",
      reason: "duplicate_content_memory",
    }
  }

  const ipShort = pruneMapTimestamps(
    memoryIpAccepted,
    params.ipHash,
    RATE_WINDOW_SHORT_MS,
    params.now
  )
  const ipBlocked = pruneMapTimestamps(
    memoryIpBlocked,
    params.ipHash,
    RATE_WINDOW_SHORT_MS,
    params.now
  )
  const emailShort = pruneMapTimestamps(
    memoryEmailAccepted,
    params.emailHash,
    RATE_WINDOW_SHORT_MS,
    params.now
  )

  if (
    ipShort.length >= MAX_ACCEPTED_PER_IP_SHORT ||
    ipBlocked.length >= MAX_BLOCKED_PER_IP_SHORT ||
    emailShort.length >= MAX_ACCEPTED_PER_EMAIL_SHORT
  ) {
    return {
      ok: false,
      code: "rate_limit",
      title: "Terlalu banyak pengiriman",
      message:
        "Anda telah mencapai batas pengiriman pesan sementara. Silakan tunggu beberapa menit sebelum mencoba lagi.",
      reason: "rate_limit_memory",
    }
  }

  const shortAgoIso = new Date(params.now - RATE_WINDOW_SHORT_MS).toISOString()
  const dupAgoIso = new Date(params.now - DUPLICATE_WINDOW_MS).toISOString()

  const [{ data: recentByEmail, error: emailQueryErr }] = await Promise.all([
    params.supabase
      .from("contact_messages")
      .select("subject,message,created_at")
      .eq("email", params.normalizedEmail)
      .gte("created_at", dupAgoIso)
      .order("created_at", { ascending: false })
      .limit(10),
  ])

  if (!emailQueryErr && recentByEmail) {
    const hasDuplicate = recentByEmail.some(
      (row) =>
        row.subject.trim().toLowerCase() ===
          params.subject.trim().toLowerCase() &&
        row.message.trim().toLowerCase() === params.message.trim().toLowerCase()
    )
    if (hasDuplicate) {
      return {
        ok: false,
        code: "duplicate",
        title: "Pesan serupa sudah diterima",
        message:
          "Pesan yang sama baru saja dikirim beberapa saat lalu. Tim kami akan segera menindaklanjutinya.",
        reason: "duplicate_content_legacy",
      }
    }

    const shortEmailCount = recentByEmail.filter(
      (row) => row.created_at >= shortAgoIso
    ).length
    if (shortEmailCount >= MAX_ACCEPTED_PER_EMAIL_SHORT) {
      return {
        ok: false,
        code: "rate_limit",
        title: "Terlalu banyak pengiriman",
        message:
          "Email ini baru saja mengirim beberapa pesan berturut-turut. Silakan tunggu beberapa menit sebelum mengirim lagi.",
        reason: "rate_limit_email_legacy",
      }
    }
  }

  return { ok: true }
}

export async function claimAcceptedAttempt(params: {
  supabase: AdminClient
  ipHash: string
  emailHash: string
  tokenNonce: string
  contentHash: string
}): Promise<{ ok: true; attemptId: string | null } | { ok: false; replayed: boolean }> {
  const now = Date.now()
  if (memoryUsedNonces.has(params.tokenNonce)) {
    return { ok: false, replayed: true }
  }
  if (memoryUsedNonces.size > MAX_IN_MEMORY_ENTRIES) {
    memoryUsedNonces.clear()
  }
  memoryUsedNonces.set(params.tokenNonce, now)

  const { data, error } = await params.supabase
    .from("contact_submission_attempts")
    .insert({
      ip_hash: params.ipHash,
      email_hash: params.emailHash,
      token_nonce: params.tokenNonce,
      outcome: "accepted",
    })
    .select("id")
    .single()

  if (error) {
    if (error.code === "23505") {
      return { ok: false, replayed: true }
    }
    if (!isMissingSchemaError(error)) {
      console.warn("Failed to claim contact submission attempt", error.message)
    }
    pushMapTimestamp(memoryIpAccepted, params.ipHash, RATE_WINDOW_DAILY_MS, now)
    pushMapTimestamp(
      memoryEmailAccepted,
      params.emailHash,
      RATE_WINDOW_DAILY_MS,
      now
    )
    if (memoryRecentContents.size > MAX_IN_MEMORY_ENTRIES) {
      memoryRecentContents.clear()
    }
    memoryRecentContents.set(params.contentHash, now)
    return { ok: true, attemptId: null }
  }

  pushMapTimestamp(memoryIpAccepted, params.ipHash, RATE_WINDOW_DAILY_MS, now)
  pushMapTimestamp(
    memoryEmailAccepted,
    params.emailHash,
    RATE_WINDOW_DAILY_MS,
    now
  )
  if (memoryRecentContents.size > MAX_IN_MEMORY_ENTRIES) {
    memoryRecentContents.clear()
  }
  memoryRecentContents.set(params.contentHash, now)

  return { ok: true, attemptId: data?.id ?? null }
}

export async function releaseClaimedAttempt(params: {
  supabase: AdminClient
  attemptId: string | null
  tokenNonce: string
  contentHash: string
}) {
  memoryUsedNonces.delete(params.tokenNonce)
  memoryRecentContents.delete(params.contentHash)

  if (!params.attemptId) return
  const { error } = await params.supabase
    .from("contact_submission_attempts")
    .delete()
    .eq("id", params.attemptId)

  if (error && !isMissingSchemaError(error)) {
    console.warn("Failed to release claimed attempt", error.message)
  }
}

export async function recordAttempt(params: {
  supabase: AdminClient
  ipHash: string
  emailHash: string | null
  tokenNonce: string | null
  contentHash?: string
  outcome: "accepted" | "rate_limited" | "spam_blocked" | "validation_failed"
  now?: number
}) {
  const now = params.now ?? Date.now()

  if (params.outcome === "accepted") {
    pushMapTimestamp(
      memoryIpAccepted,
      params.ipHash,
      RATE_WINDOW_DAILY_MS,
      now
    )
    if (params.emailHash) {
      pushMapTimestamp(
        memoryEmailAccepted,
        params.emailHash,
        RATE_WINDOW_DAILY_MS,
        now
      )
    }
    if (params.tokenNonce) {
      if (memoryUsedNonces.size > MAX_IN_MEMORY_ENTRIES) {
        memoryUsedNonces.clear()
      }
      memoryUsedNonces.set(params.tokenNonce, now)
    }
    if (params.contentHash) {
      if (memoryRecentContents.size > MAX_IN_MEMORY_ENTRIES) {
        memoryRecentContents.clear()
      }
      memoryRecentContents.set(params.contentHash, now)
    }
  } else if (
    params.outcome === "spam_blocked" ||
    params.outcome === "rate_limited"
  ) {
    pushMapTimestamp(memoryIpBlocked, params.ipHash, RATE_WINDOW_SHORT_MS, now)
  }

  const { error } = await params.supabase
    .from("contact_submission_attempts")
    .insert({
      ip_hash: params.ipHash,
      email_hash: params.emailHash,
      token_nonce: params.tokenNonce,
      outcome: params.outcome,
    })

  if (error && !isMissingSchemaError(error)) {
    console.warn("Failed to record contact submission attempt", error.message)
  }
}
