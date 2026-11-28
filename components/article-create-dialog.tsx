"use client"

import {
  ArticleForm,
  type ArticleFormCategory,
  type ArticleFormProduct,
  type ArticleFormTag,
} from "@/components/article-form"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export function ArticleCreateDialog({
  categories,
  tags,
  products,
}: {
  categories: ArticleFormCategory[]
  tags: ArticleFormTag[]
  products: ArticleFormProduct[]
}) {
  return (
    <Dialog>
      <DialogTrigger render={<Button>Artikel baru</Button>} />
      <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-[calc(100%-1rem)] overflow-y-auto sm:max-w-5xl">
        <DialogHeader className="pr-10">
          <DialogTitle>Artikel baru</DialogTitle>
          <DialogDescription>
            Tulis konten, pilih kategori, dan atur publikasi artikel.
          </DialogDescription>
        </DialogHeader>
        <ArticleForm
          categories={categories}
          dialogMode
          products={products}
          tags={tags}
        />
      </DialogContent>
    </Dialog>
  )
}
