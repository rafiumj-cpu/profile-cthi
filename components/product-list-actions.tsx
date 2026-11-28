"use client"

import { useActionState, useRef } from "react"

import {
  deleteProduct,
  type ProductActionState,
} from "@/app/admin/(protected)/produk/actions"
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

export function DeleteProductButton({ productId }: { productId: string }) {
  const formRef = useRef<HTMLFormElement>(null)
  const [state, formAction, pending] = useActionState<
    ProductActionState,
    FormData
  >(deleteProduct, {})

  return (
    <div>
      <form action={formAction} ref={formRef}>
        <input name="productId" type="hidden" value={productId} />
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
              <AlertDialogTitle>Hapus produk ini?</AlertDialogTitle>
              <AlertDialogDescription>
                Produk akan dihapus permanen dari katalog dan relasinya dengan
                artikel juga akan dihapus.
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
