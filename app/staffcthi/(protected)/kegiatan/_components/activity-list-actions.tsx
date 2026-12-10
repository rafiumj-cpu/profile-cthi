"use client"

import { useActionState, useRef } from "react"

import {
  ActionErrorPopover,
  RowPinButton,
} from "@/app/staffcthi/(protected)/_components/row-action-feedback"
import {
  deleteActivity,
  toggleActivityPin,
  type ActivityActionState,
} from "@/app/staffcthi/(protected)/kegiatan/actions"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export function DeleteActivityButton({ activityId }: { activityId: string }) {
  const formRef = useRef<HTMLFormElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [state, formAction, pending] = useActionState<
    ActivityActionState,
    FormData
  >(deleteActivity, {})

  return (
    <form action={formAction} className="inline-flex shrink-0" ref={formRef}>
      <input name="activityId" type="hidden" value={activityId} />
      <AlertDialog>
        <AlertDialogTrigger
          render={
            <Button
              className="shrink-0"
              ref={triggerRef}
              size="sm"
              type="button"
              variant="destructive"
            >
              Hapus
            </Button>
          }
        />
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus kegiatan ini?</AlertDialogTitle>
            <AlertDialogDescription>
              Kegiatan akan dihapus permanen. Foto galeri dan sampulnya juga
              akan dihapus dari penyimpanan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Batal</AlertDialogCancel>
            <AlertDialogAction
              disabled={pending}
              onClick={(event) => {
                event.preventDefault()
                formRef.current?.requestSubmit()
              }}
              variant="destructive"
            >
              {pending ? "Menghapus..." : "Ya, hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <ActionErrorPopover
        actionState={state}
        anchorRef={triggerRef}
        pending={pending}
      />
    </form>
  )
}

export function ToggleActivityPinButton({
  activityId,
  isPinned,
  pinnedCount,
}: {
  activityId: string
  isPinned: boolean
  pinnedCount?: number
}) {
  return (
    <RowPinButton
      action={toggleActivityPin}
      fieldName="activityId"
      isPinned={isPinned}
      itemId={activityId}
      itemLabel="kegiatan"
      pinnedCount={pinnedCount}
    />
  )
}
