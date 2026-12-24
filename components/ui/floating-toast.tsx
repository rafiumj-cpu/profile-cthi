"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { AlertCircle, CheckCircle2, X } from "lucide-react"

import { cn } from "@/lib/utils"

export type ToastNotificationData = {
  id: string | number
  variant: "success" | "error"
  title: string
  message: string
}

export function FloatingToast({
  toast,
  onDismiss,
  durationMs = 6000,
}: {
  toast: ToastNotificationData | null
  onDismiss: () => void
  durationMs?: number
}) {
  const [paused, setPaused] = useState(false)
  const onDismissRef = useRef(onDismiss)

  useEffect(() => {
    onDismissRef.current = onDismiss
  }, [onDismiss])

  useEffect(() => {
    if (!toast || paused) return
    const timer = window.setTimeout(() => onDismissRef.current(), durationMs)
    return () => window.clearTimeout(timer)
  }, [toast, paused, durationMs])

  const isSuccess = toast?.variant === "success"

  return (
    <div
      aria-live={isSuccess ? "polite" : "assertive"}
      className="pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom,0px))] z-60 flex justify-end sm:inset-x-auto sm:right-6 sm:bottom-6"
    >
      <AnimatePresence mode="wait">
        {toast ? (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={cn(
              "pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border p-4 shadow-elevated backdrop-blur-md",
              isSuccess
                ? "border-primary/35 bg-surface/95 text-text"
                : "border-destructive/40 bg-surface/95 text-text"
            )}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            key={toast.id}
            onBlur={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            role={isSuccess ? "status" : "alert"}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <span
              className={cn(
                "mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl",
                isSuccess
                  ? "bg-primary-soft text-primary"
                  : "bg-destructive/12 text-destructive"
              )}
            >
              {isSuccess ? (
                <CheckCircle2 aria-hidden="true" size={18} />
              ) : (
                <AlertCircle aria-hidden="true" size={18} />
              )}
            </span>
            <div className="min-w-0 flex-1 space-y-0.5">
              <p
                className={cn(
                  "text-sm font-semibold",
                  isSuccess ? "text-primary-soft-foreground" : "text-destructive"
                )}
              >
                {toast.title}
              </p>
              <p className="text-xs leading-relaxed text-text-muted sm:text-sm">
                {toast.message}
              </p>
            </div>
            <button
              aria-label="Tutup notifikasi"
              className="shrink-0 cursor-pointer rounded-lg p-1 text-text-muted transition-colors hover:bg-surface-subtle hover:text-text"
              onClick={onDismiss}
              type="button"
            >
              <X aria-hidden="true" size={16} />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
