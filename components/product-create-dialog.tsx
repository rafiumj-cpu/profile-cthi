"use client"

import { ProductForm, type ProductFormArticle } from "@/components/product-form"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export function ProductCreateDialog({
  articles,
}: {
  articles: ProductFormArticle[]
}) {
  return (
    <Dialog>
      <DialogTrigger render={<Button>Produk baru</Button>} />
      <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-[calc(100%-1rem)] overflow-y-auto sm:max-w-6xl">
        <DialogHeader className="pr-10">
          <DialogTitle>Produk baru</DialogTitle>
          <DialogDescription>
            Tambahkan detail produk dan hubungkan dengan artikel yang relevan.
          </DialogDescription>
        </DialogHeader>
        <ProductForm articles={articles} dialogMode />
      </DialogContent>
    </Dialog>
  )
}
