"use client"

import { useActionState, useRef, useState } from "react"
import { AlertCircle, Pin, PinOff, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent } from "@/components/ui/popover"

export const MAX_PINNED_HOME_ITEMS = 2

export type RowActionFeedbackState = {
  message?: string
  success?: boolean
}

export function ActionErrorPopover({
  anchorRef,
  actionState,
  pending,
}: {
  anchorRef: React.RefObject<HTMLElement | null>
  actionState: RowActionFeedbackState
  pending: boolean
}) {
  // Store the exact state object dismissed by the user so a repeat error submit opens cleanly again.
  const [dismissedState, setDismissedState] =
    useState<RowActionFeedbackState | null>(null)
  const hasMessage = Boolean(actionState.message)
  const open = hasMessage && !pending && dismissedState !== actionState

  return (
    <Popover
      modal={false}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setDismissedState(actionState)
        }
      }}
      open={open}
    >
      <PopoverContent
        align="end"
        anchor={anchorRef}
        aria-live="polite"
        className="border-destructive/35 bg-popover text-destructive"
        finalFocus={false}
        initialFocus={false}
        role="alert"
        showArrow
        arrowClassName="border-destructive/35"
        side="top"
        sideOffset={8}
      >
        <div className="flex items-start gap-2">
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0 text-destructive"
          />
          <p className="min-w-0 flex-1 leading-relaxed">{actionState.message}</p>
          <button
            aria-label="Tutup peringatan"
            className="shrink-0 rounded p-0.5 text-destructive/75 transition-colors hover:bg-destructive/10 hover:text-destructive"
            onClick={() => setDismissedState(actionState)}
            type="button"
          >
            <X aria-hidden="true" className="size-3.5" />
          </button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export function RowPinButton({
  action,
  fieldName,
  itemId,
  isPinned,
  itemLabel,
  pinnedCount,
  maxPinned = MAX_PINNED_HOME_ITEMS,
}: {
  action: (
    previousState: RowActionFeedbackState,
    formData: FormData
  ) => Promise<RowActionFeedbackState>
  fieldName: "productId" | "articleId" | "activityId"
  itemId: string
  isPinned: boolean
  itemLabel: string
  pinnedCount?: number
  maxPinned?: number
}) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [state, formAction, pending] = useActionState<
    RowActionFeedbackState,
    FormData
  >(action, {})

  const isLimitReached =
    !isPinned && pinnedCount !== undefined && pinnedCount >= maxPinned
  const buttonTitle = isPinned
    ? "Lepas pin beranda"
    : isLimitReached
      ? `Pin beranda penuh (${pinnedCount}/${maxPinned}). Lepas pin ${itemLabel} lain terlebih dahulu.`
      : "Highlight / Pin di beranda"

  return (
    <form action={formAction} className="inline-flex shrink-0">
      <input name={fieldName} type="hidden" value={itemId} />
      <input
        name="nextPinned"
        type="hidden"
        value={isPinned ? "false" : "true"}
      />
      <Button
        aria-label={isPinned ? "Lepas pin beranda" : "Pin ke beranda"}
        className="shrink-0"
        disabled={pending}
        ref={buttonRef}
        size="sm"
        title={buttonTitle}
        type="submit"
        variant={isPinned ? "default" : "outline"}
      >
        {isPinned ? (
          <>
            <PinOff aria-hidden="true" className="size-3.5" />
            <span>Unpin</span>
          </>
        ) : (
          <>
            <Pin aria-hidden="true" className="size-3.5" />
            <span>Pin</span>
          </>
        )}
      </Button>
      <ActionErrorPopover
        actionState={state}
        anchorRef={buttonRef}
        pending={pending}
      />
    </form>
  )
}
