"use client"

import { useActionState, useRef } from "react"
import { Pin, PinOff } from "lucide-react"

import {
  deleteProduct,
  toggleProductPin,
  type ProductActionState,
} from "@/app/staffcthi/(protected)/produk/actions"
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

export function ToggleProductPinButton({
  productId,
  isPinned,
}: {
  productId: string
  isPinned: boolean
}) {
  const [state, formAction, pending] = useActionState<
    ProductActionState,
    FormData
  >(toggleProductPin, {})

  return (
    <form action={formAction}>
      <input name="productId" type="hidden" value={productId} />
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
