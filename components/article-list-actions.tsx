"use client"

import { useActionState, useRef } from "react"

import {
  restoreArticle,
  softDeleteArticle,
  type ArticleActionState,
} from "@/app/admin/(protected)/artikel/actions"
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
  const [state, formAction, pending] = useActionState<
    ArticleActionState,
    FormData
  >(softDeleteArticle, {})

  return (
    <>
      <form action={formAction} ref={formRef}>
        <input name="articleId" type="hidden" value={articleId} />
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
              <AlertDialogTitle>Hapus artikel ini?</AlertDialogTitle>
              <AlertDialogDescription>
                Artikel akan disembunyikan dari daftar dan halaman publik.
                Super admin dapat memulihkannya dari arsip.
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
        <p className="mt-1 text-xs text-destructive" role="alert">
          {state.message}
        </p>
      ) : null}
    </>
  )
}

export function RestoreArticleButton({ articleId }: { articleId: string }) {
  const [state, formAction, pending] = useActionState<
    ArticleActionState,
    FormData
  >(restoreArticle, {})

  return (
    <form action={formAction}>
      <input name="articleId" type="hidden" value={articleId} />
      <Button disabled={pending} size="sm" type="submit" variant="outline">
        {pending ? "Memulihkan..." : "Pulihkan"}
      </Button>
      {state.message ? (
        <p className="mt-1 text-xs text-destructive" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  )
}
