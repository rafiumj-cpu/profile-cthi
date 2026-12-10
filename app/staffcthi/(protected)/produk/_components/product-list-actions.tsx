"use client"

import { useActionState, useRef } from "react"

import {
  ActionErrorPopover,
  RowPinButton,
} from "@/app/staffcthi/(protected)/_components/row-action-feedback"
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
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [state, formAction, pending] = useActionState<
    ProductActionState,
    FormData
  >(deleteProduct, {})

  return (
    <form action={formAction} className="inline-flex shrink-0" ref={formRef}>
      <input name="productId" type="hidden" value={productId} />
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
      <ActionErrorPopover
        actionState={state}
        anchorRef={triggerRef}
        pending={pending}
      />
    </form>
  )
}

export function ToggleProductPinButton({
  productId,
  isPinned,
  pinnedCount,
}: {
  productId: string
  isPinned: boolean
  pinnedCount?: number
}) {
  return (
    <RowPinButton
      action={toggleProductPin}
      fieldName="productId"
      isPinned={isPinned}
      itemId={productId}
      itemLabel="produk"
      pinnedCount={pinnedCount}
    />
  )
}
