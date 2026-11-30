"use client"

import { ActivityForm, type ActivityFormProduct } from "./activity-form"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export function ActivityCreateDialog({
  products,
}: {
  products: ActivityFormProduct[]
}) {
  return (
    <Dialog>
      <DialogTrigger render={<Button>Kegiatan baru</Button>} />
      <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-[calc(100%-1rem)] overflow-y-auto sm:max-w-5xl">
        <DialogHeader className="pr-10">
          <DialogTitle>Kegiatan baru</DialogTitle>
          <DialogDescription>
            Isi informasi kegiatan dan unggah dokumentasi fotonya.
          </DialogDescription>
        </DialogHeader>
        <ActivityForm coverPath="" dialogMode photos={[]} products={products} />
      </DialogContent>
    </Dialog>
  )
}
