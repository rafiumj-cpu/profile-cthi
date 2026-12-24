"use client"

import { useCallback, useEffect, useRef, useState, useTransition } from "react"
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MailOpen,
  MailQuestion,
} from "lucide-react"

import {
  markContactMessageAsRead,
  toggleContactMessageReadStatus,
} from "@/app/staffcthi/(protected)/pesan/actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  FloatingToast,
  type ToastNotificationData,
} from "@/components/ui/floating-toast"

function formatReadTimestamp(iso: string) {
  return (
    new Date(iso).toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    }) + " WIB"
  )
}

export function MessageReadPanel({
  messageId,
  initialReadAt,
  subject,
  createdAtLabel,
  children,
}: {
  messageId: string
  initialReadAt: string | null
  subject: string
  createdAtLabel: string
  children: React.ReactNode
}) {
  const [readAt, setReadAt] = useState<string | null>(initialReadAt)
  const [justAutoMarked, setJustAutoMarked] = useState(false)
  const [isAutoMarking, setIsAutoMarking] = useState(!initialReadAt)
  const [actionError, setActionError] = useState<string | null>(null)
  const [toast, setToast] = useState<ToastNotificationData | null>(null)
  const [isPending, startTransition] = useTransition()

  const autoMarkAttemptedForRef = useRef<string | null>(null)
  const mountedRef = useRef(true)

  const dismissToast = useCallback(() => {
    setToast(null)
  }, [])

  const showToast = useCallback(
    (variant: "success" | "error", title: string, message: string) => {
      setToast({
        id: Date.now(),
        variant,
        title,
        message,
      })
    },
    []
  )

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    if (initialReadAt) return
    if (autoMarkAttemptedForRef.current === messageId) return
    autoMarkAttemptedForRef.current = messageId

    markContactMessageAsRead(messageId)
      .then((result) => {
        if (!mountedRef.current) return
        setIsAutoMarking(false)
        if (result.ok) {
          setReadAt(result.readAt)
          setJustAutoMarked(result.justMarkedRead)
          setActionError(null)
          if (result.justMarkedRead) {
            showToast(
              "success",
              "Pesan telah dibaca",
              "Status pesan otomatis diperbarui menjadi sudah dibaca."
            )
          }
        } else {
          setActionError(result.error)
          showToast("error", "Gagal menandai dibaca", result.error)
        }
      })
      .catch((error) => {
        console.error("Unexpected error while marking message read", error)
        if (!mountedRef.current) return
        setIsAutoMarking(false)
        const message =
          "Status pesan gagal diperbarui otomatis. Silakan coba lagi."
        setActionError(message)
        showToast("error", "Gagal menandai dibaca", message)
      })
  }, [initialReadAt, messageId, showToast])

  function handleRetryAutoMark() {
    setActionError(null)
    setIsAutoMarking(true)
    startTransition(async () => {
      try {
        const result = await markContactMessageAsRead(messageId)
        if (!mountedRef.current) return
        setIsAutoMarking(false)
        if (result.ok) {
          setReadAt(result.readAt)
          setJustAutoMarked(result.justMarkedRead)
          showToast(
            "success",
            "Pesan telah dibaca",
            "Status pesan berhasil diperbarui menjadi sudah dibaca."
          )
        } else {
          setActionError(result.error)
          showToast("error", "Gagal menandai dibaca", result.error)
        }
      } catch (error) {
        console.error("Unexpected error retrying mark read", error)
        if (!mountedRef.current) return
        setIsAutoMarking(false)
        const message = "Terjadi kendala jaringan. Silakan coba lagi."
        setActionError(message)
        showToast("error", "Gagal menandai dibaca", message)
      }
    })
  }

  function handleToggleReadStatus() {
    const targetStatus: "read" | "unread" = readAt ? "unread" : "read"
    setActionError(null)
    startTransition(async () => {
      try {
        const result = await toggleContactMessageReadStatus(
          messageId,
          targetStatus
        )
        if (!mountedRef.current) return
        if (result.ok) {
          setReadAt(result.readAt)
          setJustAutoMarked(false)
          if (result.readAt) {
            showToast(
              "success",
              "Pesan telah dibaca",
              "Status pesan diperbarui menjadi sudah dibaca."
            )
          } else {
            showToast(
              "success",
              "Ditandai belum dibaca",
              "Status pesan dikembalikan menjadi belum dibaca."
            )
          }
        } else {
          setActionError(result.error)
          showToast("error", "Gagal memperbarui status", result.error)
        }
      } catch (error) {
        console.error("Unexpected error toggling message read status", error)
        if (!mountedRef.current) return
        const message = "Status pesan tidak dapat diperbarui. Silakan coba lagi."
        setActionError(message)
        showToast("error", "Gagal memperbarui status", message)
      }
    })
  }

  return (
    <>
      <Card>
        <CardHeader className="border-b">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              Diterima {createdAtLabel}
            </p>
            {readAt ? (
              <Badge
                className="border border-primary/25 bg-primary-soft text-primary-soft-foreground"
                variant="secondary"
              >
                <CheckCircle2 aria-hidden="true" className="size-3.5" />
                Telah dibaca
              </Badge>
            ) : isAutoMarking ? (
              <Badge variant="outline">
                <Loader2
                  aria-hidden="true"
                  className="size-3.5 animate-spin"
                />
                Memperbarui status...
              </Badge>
            ) : (
              <Badge variant="default">Belum dibaca</Badge>
            )}
          </div>
          <CardTitle className="text-2xl">{subject}</CardTitle>
        </CardHeader>

        <CardContent className="gap-6">
          {actionError ? (
            <div
              className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              role="alert"
            >
              <div className="flex min-w-0 items-start gap-2.5">
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <p>{actionError}</p>
              </div>
              {!readAt ? (
                <Button
                  disabled={isPending || isAutoMarking}
                  onClick={handleRetryAutoMark}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  Coba lagi
                </Button>
              ) : null}
            </div>
          ) : readAt ? (
            <div
              className={
                justAutoMarked
                  ? "flex items-start gap-3 rounded-lg border border-primary/30 bg-primary-soft/75 px-4 py-3 text-sm text-primary-soft-foreground"
                  : "flex items-start gap-3 rounded-lg border border-border bg-muted/45 px-4 py-3 text-sm text-foreground"
              }
              role="status"
            >
              {justAutoMarked ? (
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
              ) : (
                <MailOpen
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
              )}
              <div className="space-y-0.5">
                <p className="font-medium">
                  {justAutoMarked
                    ? "Pesan ini telah ditandai sudah dibaca"
                    : "Pesan sudah dibaca"}
                </p>
                <p className="text-xs opacity-90">
                  Dibaca pada {formatReadTimestamp(readAt)}.
                </p>
              </div>
            </div>
          ) : isAutoMarking ? (
            <div
              className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground"
              role="status"
            >
              <Loader2
                aria-hidden="true"
                className="size-4 shrink-0 animate-spin text-primary"
              />
              <span>Menandai pesan sebagai sudah dibaca...</span>
            </div>
          ) : (
            <div
              className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-foreground"
              role="status"
            >
              <MailQuestion
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-warning"
              />
              <div className="space-y-0.5">
                <p className="font-medium">Pesan belum dibaca</p>
                <p className="text-xs text-muted-foreground">
                  Tekan tombol di bawah jika Anda ingin menandainya sudah
                  dibaca kembali.
                </p>
              </div>
            </div>
          )}

          {children}

          <div className="flex flex-wrap items-center gap-3 border-t pt-4">
            <Button
              disabled={isPending || isAutoMarking}
              onClick={handleToggleReadStatus}
              type="button"
              variant={readAt ? "outline" : "default"}
            >
              {isPending ? (
                <Loader2
                  aria-hidden="true"
                  className="size-4 animate-spin"
                />
              ) : null}
              {readAt ? "Tandai belum dibaca" : "Tandai sudah dibaca"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <FloatingToast onDismiss={dismissToast} toast={toast} />
    </>
  )
}
