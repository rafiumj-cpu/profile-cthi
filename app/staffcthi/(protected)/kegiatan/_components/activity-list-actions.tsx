"use client"

import { useActionState, useRef } from "react"
import { Pin, PinOff } from "lucide-react"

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
  const [state, formAction, pending] = useActionState<
    ActivityActionState,
    FormData
  >(deleteActivity, {})

  return (
    <div>
      <form action={formAction} ref={formRef}>
        <input name="activityId" type="hidden" value={activityId} />
        <AlertDialog>
          <AlertDialogTrigger
            render={
              <Button size="sm" type="button" variant="destructive">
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
      </form>
      {state.message ? (
        <p
          aria-live="polite"
          className="mt-1 max-w-48 text-right text-xs text-destructive"
          role="alert"
        >
          {state.message}
        </p>
      ) : null}
    </div>
  )
}

export function ToggleActivityPinButton({
  activityId,
  isPinned,
}: {
  activityId: string
  isPinned: boolean
}) {
  const [state, formAction, pending] = useActionState<
    ActivityActionState,
    FormData
  >(toggleActivityPin, {})

  return (
    <form action={formAction}>
      <input name="activityId" type="hidden" value={activityId} />
      <input
        name="nextPinned"
        type="hidden"
        value={isPinned ? "false" : "true"}
      />
      <Button
        aria-label={isPinned ? "Lepas pin beranda" : "Pin ke beranda"}
        disabled={pending}
        size="sm"
        title={isPinned ? "Lepas pin beranda" : "Highlight / Pin di beranda"}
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
      {state.message ? (
        <p className="mt-1 text-xs text-destructive" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  )
}
