"use client"

import { useActionState, useRef } from "react"

import {
  ActionErrorPopover,
  RowPinButton,
} from "@/app/staffcthi/(protected)/_components/row-action-feedback"
import {
  restoreArticle,
  softDeleteArticle,
  toggleArticlePin,
  type ArticleActionState,
} from "@/app/staffcthi/(protected)/artikel/actions"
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

export function DeleteArticleButton({ articleId }: { articleId: string }) {
  const formRef = useRef<HTMLFormElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [state, formAction, pending] = useActionState<
    ArticleActionState,
    FormData
  >(softDeleteArticle, {})

  return (
    <form action={formAction} className="inline-flex shrink-0" ref={formRef}>
      <input name="articleId" type="hidden" value={articleId} />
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
            <AlertDialogTitle>Hapus artikel ini?</AlertDialogTitle>
            <AlertDialogDescription>
              Artikel akan disembunyikan dari daftar dan halaman publik. Super
              admin dapat memulihkannya dari arsip.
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

export function RestoreArticleButton({ articleId }: { articleId: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [state, formAction, pending] = useActionState<
    ArticleActionState,
    FormData
  >(restoreArticle, {})

  return (
    <form action={formAction} className="inline-flex shrink-0">
      <input name="articleId" type="hidden" value={articleId} />
      <Button
        className="shrink-0"
        disabled={pending}
        ref={buttonRef}
        size="sm"
        type="submit"
        variant="outline"
      >
        {pending ? "Memulihkan..." : "Pulihkan"}
      </Button>
      <ActionErrorPopover
        actionState={state}
        anchorRef={buttonRef}
        pending={pending}
      />
    </form>
  )
}

export function ToggleArticlePinButton({
  articleId,
  isPinned,
  pinnedCount,
}: {
  articleId: string
  isPinned: boolean
  pinnedCount?: number
}) {
  return (
    <RowPinButton
      action={toggleArticlePin}
      fieldName="articleId"
      isPinned={isPinned}
      itemId={articleId}
      itemLabel="artikel"
      pinnedCount={pinnedCount}
    />
  )
}
