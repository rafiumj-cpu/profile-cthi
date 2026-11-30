"use client"

import { useState } from "react"
import { Heart } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function ProductWishlistButton({
  productName,
}: {
  productName: string
}) {
  const [liked, setLiked] = useState(false)

  return (
    <Button
      aria-label={
        liked
          ? `Hapus ${productName} dari favorit`
          : `Simpan ${productName} ke favorit`
      }
      aria-pressed={liked}
      onClick={() => setLiked((prev) => !prev)}
      size="icon"
      type="button"
      variant="ghost"
    >
      <Heart
        aria-hidden="true"
        className={cn(
          "size-4 transition-colors",
          liked ? "fill-destructive stroke-destructive" : "text-text-muted",
        )}
      />
    </Button>
  )
}
