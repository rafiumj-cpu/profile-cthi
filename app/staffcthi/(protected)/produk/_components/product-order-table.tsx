"use client"

import Image from "next/image"
import Link from "next/link"
import {
  useCallback,
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react"
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react"

import {
  moveProductOrder,
  reorderProducts,
} from "@/app/staffcthi/(protected)/produk/actions"
import {
  DeleteProductButton,
  ToggleProductPinButton,
} from "@/app/staffcthi/(protected)/produk/_components/product-list-actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { parseProductImages } from "@/lib/product-images"

export type AdminProductRow = {
  id: string
  name: string
  slug: string
  image_url: string | null
  price: number
  is_pinned: boolean | null
  is_preorder: boolean | null
  preorder_days: number | null
  status: string
  sort_order?: number | null
}

const LONG_PRESS_DELAY_MS = 320
const TOUCH_MOVE_TOLERANCE_PX = 8
const INTERACTIVE_SELECTOR = "button, a, input, select, textarea, label"

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price)
}

export function ProductOrderTable({
  products,
  pinnedCount,
  total,
  startIndex,
  isFiltered,
  sortOrderAvailable,
}: {
  products: AdminProductRow[]
  pinnedCount: number
  total: number
  startIndex: number
  isFiltered: boolean
  sortOrderAvailable: boolean
}) {
  const canReorder = sortOrderAvailable && !isFiltered
  const [isPending, startTransition] = useTransition()
  const [optimisticProducts, setOptimisticProducts] = useOptimistic(
    products,
    (_current, next: AdminProductRow[]) => next
  )
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [dropTargetId, setDropTargetId] = useState<string | null>(null)
  const [isTouchPressing, setIsTouchPressing] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  const rowElementsRef = useRef<Map<string, HTMLTableRowElement>>(new Map())
  const touchSessionRef = useRef<{
    mode: "touch" | "pen"
    identifier: number
    productId: string
    startX: number
    startY: number
    active: boolean
    timerId: number | null
  } | null>(null)
  const dropTargetIdRef = useRef<string | null>(null)

  const setDropTarget = useCallback((id: string | null) => {
    dropTargetIdRef.current = id
    setDropTargetId(id)
  }, [])

  const draggedProduct = draggedId
    ? (optimisticProducts.find((item) => item.id === draggedId) ?? null)
    : null
  const draggedIndex = draggedId
    ? optimisticProducts.findIndex((item) => item.id === draggedId)
    : -1

  const commitReorder = useCallback(
    (sourceId: string, targetId: string) => {
      if (!sourceId || sourceId === targetId || !canReorder || isPending) return

      const sourceIndex = optimisticProducts.findIndex((p) => p.id === sourceId)
      const targetIndex = optimisticProducts.findIndex((p) => p.id === targetId)
      if (sourceIndex === -1 || targetIndex === -1) return

      const sourceItem = optimisticProducts[sourceIndex]!
      const targetItem = optimisticProducts[targetIndex]!
      if (Boolean(sourceItem.is_pinned) !== Boolean(targetItem.is_pinned)) {
        return
      }

      setErrorMessage("")
      const nextList = [...optimisticProducts]
      const [moved] = nextList.splice(sourceIndex, 1)
      if (!moved) return
      nextList.splice(targetIndex, 0, moved)

      startTransition(async () => {
        setOptimisticProducts(nextList)
        const result = await reorderProducts(
          nextList.map((item) => item.id),
          startIndex
        )
        if (result.message) {
          setErrorMessage(result.message)
        }
      })
    },
    [canReorder, isPending, optimisticProducts, setOptimisticProducts, startIndex]
  )

  function handleMove(index: number, direction: -1 | 1) {
    const target = optimisticProducts[index]
    if (!target || !canReorder || isPending) return

    setErrorMessage("")
    const neighborIndex = index + direction
    const neighbor = optimisticProducts[neighborIndex]
    const canSwapOnPage =
      Boolean(neighbor) &&
      Boolean(neighbor?.is_pinned) === Boolean(target.is_pinned)

    startTransition(async () => {
      if (canSwapOnPage && neighbor) {
        const nextList = [...optimisticProducts]
        ;[nextList[index], nextList[neighborIndex]] = [neighbor, target]
        setOptimisticProducts(nextList)
      }
      const result = await moveProductOrder(
        target.id,
        direction === -1 ? "up" : "down"
      )
      if (result.message) {
        setErrorMessage(result.message)
      }
    })
  }

  function handleDropOn(targetId: string) {
    const sourceId = draggedId
    setDraggedId(null)
    setDropTarget(null)
    if (!sourceId) return
    commitReorder(sourceId, targetId)
  }

  const clearTouchSession = useCallback(() => {
    const session = touchSessionRef.current
    if (session?.timerId !== null && session?.timerId !== undefined) {
      window.clearTimeout(session.timerId)
    }
    if (session) {
      const rowEl = rowElementsRef.current.get(session.productId)
      if (rowEl) rowEl.style.touchAction = ""
    }
    document.body.style.userSelect = ""
    touchSessionRef.current = null
    setIsTouchPressing(false)
    setDraggedId(null)
    setDropTarget(null)
  }, [setDropTarget])

  useEffect(() => {
    if (!isTouchPressing) return

    function findTargetRowId(clientY: number, sourceId: string): string | null {
      const sourceItem = optimisticProducts.find((item) => item.id === sourceId)
      if (!sourceItem) return null

      for (const candidate of optimisticProducts) {
        if (candidate.id === sourceId) continue
        if (Boolean(candidate.is_pinned) !== Boolean(sourceItem.is_pinned)) {
          continue
        }
        const rowEl = rowElementsRef.current.get(candidate.id)
        if (!rowEl) continue
        const rect = rowEl.getBoundingClientRect()
        if (clientY >= rect.top && clientY <= rect.bottom) {
          return candidate.id
        }
      }
      return null
    }

    function updateHoverTarget(clientY: number, sourceId: string) {
      if (clientY < 72) {
        window.scrollBy({ top: -16 })
      } else if (clientY > window.innerHeight - 72) {
        window.scrollBy({ top: 16 })
      }

      const nextTargetId = findTargetRowId(clientY, sourceId)
      if (nextTargetId !== dropTargetIdRef.current) {
        setDropTarget(nextTargetId)
      }
    }

    function handleTouchMove(event: TouchEvent) {
      const session = touchSessionRef.current
      if (!session || session.mode !== "touch") return

      const trackedTouch = Array.from(event.touches).find(
        (t) => t.identifier === session.identifier
      )
      if (!trackedTouch) return

      if (!session.active) {
        const distance = Math.hypot(
          trackedTouch.clientX - session.startX,
          trackedTouch.clientY - session.startY
        )
        if (distance > TOUCH_MOVE_TOLERANCE_PX) {
          clearTouchSession()
        }
        return
      }

      event.preventDefault()
      updateHoverTarget(trackedTouch.clientY, session.productId)
    }

    function handleTouchEnd(event: TouchEvent) {
      const session = touchSessionRef.current
      if (!session || session.mode !== "touch") return

      const ended = Array.from(event.changedTouches).some(
        (t) => t.identifier === session.identifier
      )
      if (!ended) return

      const wasActive = session.active
      const sourceId = session.productId
      const targetId = dropTargetIdRef.current
      clearTouchSession()

      if (wasActive && targetId) {
        commitReorder(sourceId, targetId)
      }
    }

    function handleTouchCancel() {
      const session = touchSessionRef.current
      if (session?.mode === "touch") {
        clearTouchSession()
      }
    }

    function handlePointerMove(event: PointerEvent) {
      const session = touchSessionRef.current
      if (
        !session ||
        session.mode !== "pen" ||
        event.pointerId !== session.identifier
      ) {
        return
      }

      if (!session.active) {
        const distance = Math.hypot(
          event.clientX - session.startX,
          event.clientY - session.startY
        )
        if (distance > TOUCH_MOVE_TOLERANCE_PX) {
          clearTouchSession()
        }
        return
      }

      updateHoverTarget(event.clientY, session.productId)
    }

    function handlePointerUp(event: PointerEvent) {
      const session = touchSessionRef.current
      if (
        !session ||
        session.mode !== "pen" ||
        event.pointerId !== session.identifier
      ) {
        return
      }

      const wasActive = session.active
      const sourceId = session.productId
      const targetId = dropTargetIdRef.current
      clearTouchSession()

      if (wasActive && targetId) {
        commitReorder(sourceId, targetId)
      }
    }

    function handlePointerCancel(event: PointerEvent) {
      const session = touchSessionRef.current
      if (
        session?.mode === "pen" &&
        event.pointerId === session.identifier
      ) {
        clearTouchSession()
      }
    }

    window.addEventListener("touchmove", handleTouchMove, { passive: false })
    window.addEventListener("touchend", handleTouchEnd)
    window.addEventListener("touchcancel", handleTouchCancel)
    window.addEventListener("pointermove", handlePointerMove)
    window.addEventListener("pointerup", handlePointerUp)
    window.addEventListener("pointercancel", handlePointerCancel)

    return () => {
      window.removeEventListener("touchmove", handleTouchMove)
      window.removeEventListener("touchend", handleTouchEnd)
      window.removeEventListener("touchcancel", handleTouchCancel)
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerup", handlePointerUp)
      window.removeEventListener("pointercancel", handlePointerCancel)
    }
  }, [
    clearTouchSession,
    commitReorder,
    isTouchPressing,
    optimisticProducts,
    setDropTarget,
  ])

  function startLongPressSession(
    mode: "touch" | "pen",
    identifier: number,
    productId: string,
    clientX: number,
    clientY: number
  ) {
    clearTouchSession()
    const timerId = window.setTimeout(() => {
      const session = touchSessionRef.current
      if (!session || session.identifier !== identifier) return
      session.active = true
      session.timerId = null
      const rowEl = rowElementsRef.current.get(productId)
      if (rowEl) rowEl.style.touchAction = "none"
      document.body.style.userSelect = "none"
      setDraggedId(productId)
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(20)
      }
    }, LONG_PRESS_DELAY_MS)

    touchSessionRef.current = {
      mode,
      identifier,
      productId,
      startX: clientX,
      startY: clientY,
      active: false,
      timerId,
    }
    setIsTouchPressing(true)
  }

  function handleRowTouchStart(
    event: React.TouchEvent<HTMLTableRowElement>,
    productId: string
  ) {
    if (
      !canReorder ||
      isPending ||
      event.touches.length !== 1 ||
      (event.target instanceof Element &&
        Boolean(event.target.closest(INTERACTIVE_SELECTOR)))
    ) {
      return
    }
    const touch = event.touches[0]
    if (!touch) return
    startLongPressSession(
      "touch",
      touch.identifier,
      productId,
      touch.clientX,
      touch.clientY
    )
  }

  function handleRowPointerDown(
    event: React.PointerEvent<HTMLTableRowElement>,
    productId: string
  ) {
    if (
      event.pointerType !== "pen" ||
      !canReorder ||
      isPending ||
      (event.target instanceof Element &&
        Boolean(event.target.closest(INTERACTIVE_SELECTOR)))
    ) {
      return
    }
    startLongPressSession(
      "pen",
      event.pointerId,
      productId,
      event.clientX,
      event.clientY
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        {!sortOrderAvailable ? (
          <p className="text-warning">
            Migrasi urutan produk belum dijalankan di Supabase. Jalankan file
            migrasi{" "}
            <code className="rounded bg-muted px-1 py-0.5 text-[11px]">
              20261204104500_add_products_sort_order.sql
            </code>{" "}
            untuk mengaktifkan pengaturan urutan.
          </p>
        ) : isFiltered ? (
          <p>
            Kosongkan pencarian dan filter status untuk mengubah urutan tampilan
            produk.
          </p>
        ) : isTouchPressing && draggedId ? (
          <p className="font-medium text-primary">
            Mode geser aktif — arahkan ke baris tujuan lalu lepaskan untuk
            menyimpan urutan.
          </p>
        ) : (
          <p>
            Urutan menentukan tata letak produk di Beranda dan halaman Katalog
            Produk. Seret baris, tekan lama lalu geser di layar sentuh, atau
            klik ↑/↓.
          </p>
        )}
        {isPending ? (
          <span aria-live="polite" className="font-medium text-primary">
            Menyimpan urutan...
          </span>
        ) : null}
      </div>

      {errorMessage ? (
        <p
          aria-live="polite"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}

      <div className="shadow-surface overflow-hidden rounded-xl border border-border bg-card max-[560px]:max-w-full">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-28">Urutan</TableHead>
              <TableHead>Produk</TableHead>
              <TableHead>Harga</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className={isTouchPressing ? "select-none" : undefined}>
            {optimisticProducts.length ? (
              optimisticProducts.map((product, index) => {
                const images = parseProductImages(product.image_url)
                const primaryImage = images[0] ?? null
                const globalIndex = startIndex + index
                const isPinned = Boolean(product.is_pinned)
                const isFirstInGroup = isPinned
                  ? globalIndex === 0
                  : globalIndex === pinnedCount
                const isLastInGroup = isPinned
                  ? globalIndex === pinnedCount - 1
                  : globalIndex === total - 1
                const canMoveUp = canReorder && !isPending && !isFirstInGroup
                const canMoveDown = canReorder && !isPending && !isLastInGroup
                const isDragging = draggedId === product.id
                const canAcceptDrop =
                  Boolean(draggedProduct) &&
                  draggedProduct?.id !== product.id &&
                  Boolean(draggedProduct?.is_pinned) === isPinned
                const isDropTarget =
                  canAcceptDrop && dropTargetId === product.id
                const movingUpward =
                  isDropTarget && draggedIndex !== -1 && index < draggedIndex
                const movingDownward =
                  isDropTarget && draggedIndex !== -1 && index > draggedIndex

                return (
                  <TableRow
                    className={`transition-colors ${
                      isDragging
                        ? isTouchPressing
                          ? "touch-none bg-primary/10 ring-2 ring-inset ring-primary"
                          : "opacity-50"
                        : ""
                    } ${
                      isDropTarget
                        ? `bg-primary/5 ${
                            movingUpward
                              ? "border-t-2 border-t-primary"
                              : movingDownward
                                ? "border-b-2 border-b-primary"
                                : "ring-2 ring-inset ring-primary/45"
                          }`
                        : ""
                    }`}
                    draggable={canReorder && !isPending && !isTouchPressing}
                    key={product.id}
                    onContextMenu={(event) => {
                      if (isTouchPressing) {
                        event.preventDefault()
                      }
                    }}
                    onDragEnd={() => {
                      setDraggedId(null)
                      setDropTarget(null)
                    }}
                    onDragLeave={() => {
                      if (dropTargetId === product.id) {
                        setDropTarget(null)
                      }
                    }}
                    onDragOver={(event) => {
                      if (!canAcceptDrop) return
                      event.preventDefault()
                      event.dataTransfer.dropEffect = "move"
                      if (dropTargetId !== product.id) {
                        setDropTarget(product.id)
                      }
                    }}
                    onDragStart={(event) => {
                      if (!canReorder || isPending) {
                        event.preventDefault()
                        return
                      }
                      setDraggedId(product.id)
                      event.dataTransfer.effectAllowed = "move"
                      event.dataTransfer.setData("text/plain", product.id)
                    }}
                    onDrop={(event) => {
                      if (!canAcceptDrop) return
                      event.preventDefault()
                      handleDropOn(product.id)
                    }}
                    onPointerDown={(event) =>
                      handleRowPointerDown(event, product.id)
                    }
                    onTouchStart={(event) =>
                      handleRowTouchStart(event, product.id)
                    }
                    ref={(node) => {
                      if (node) {
                        rowElementsRef.current.set(product.id, node)
                      } else {
                        rowElementsRef.current.delete(product.id)
                      }
                    }}
                  >
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className={`inline-flex touch-none text-muted-foreground/70 ${
                            canReorder && !isPending
                              ? "cursor-grab active:cursor-grabbing"
                              : "opacity-35"
                          }`}
                          title={
                            canReorder
                              ? "Seret atau tekan lama untuk memindahkan urutan"
                              : undefined
                          }
                        >
                          <GripVertical className="size-4" />
                        </span>
                        <span className="inline-flex min-w-6 justify-center rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
                          {globalIndex + 1}
                        </span>
                        <div className="flex items-center gap-0.5">
                          <Button
                            aria-label={`Naikkan urutan ${product.name}`}
                            disabled={!canMoveUp}
                            onClick={() => handleMove(index, -1)}
                            size="icon-xs"
                            title={
                              isFirstInGroup && !isPinned && canReorder
                                ? "Klik Pin untuk memindahkan produk ke bagian atas"
                                : "Naikkan urutan"
                            }
                            type="button"
                            variant="ghost"
                          >
                            <ArrowUp />
                          </Button>
                          <Button
                            aria-label={`Turunkan urutan ${product.name}`}
                            disabled={!canMoveDown}
                            onClick={() => handleMove(index, 1)}
                            size="icon-xs"
                            title={
                              isLastInGroup && isPinned && canReorder
                                ? "Lepas pin jika ingin memindahkan ke daftar reguler"
                                : "Turunkan urutan"
                            }
                            type="button"
                            variant="ghost"
                          >
                            <ArrowDown />
                          </Button>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-72 whitespace-normal">
                      <div className="flex items-center gap-3">
                        <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted">
                          {primaryImage ? (
                            <Image
                              alt=""
                              className="object-cover"
                              fill
                              sizes="56px"
                              src={primaryImage}
                            />
                          ) : null}
                          {images.length > 1 ? (
                            <span className="absolute right-0.5 bottom-0.5 rounded bg-surface/90 px-1 text-[10px] font-semibold text-text shadow-xs">
                              {images.length}
                            </span>
                          ) : null}
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="font-medium">{product.name}</span>
                          <div className="flex flex-wrap gap-1">
                            {product.is_pinned ? (
                              <Badge variant="default">Pin Beranda</Badge>
                            ) : null}
                            {product.is_preorder ? (
                              <Badge className="w-fit" variant="outline">
                                {product.preorder_days
                                  ? `Pre-Order ${product.preorder_days} hari`
                                  : "Pre-Order"}
                              </Badge>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{formatPrice(product.price)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          product.status === "published"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {product.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-48 truncate text-muted-foreground">
                      {product.slug}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <ToggleProductPinButton
                          isPinned={isPinned}
                          pinnedCount={pinnedCount}
                          productId={product.id}
                        />
                        <Button
                          nativeButton={false}
                          render={
                            <Link href={`/staffcthi/produk/${product.id}`} />
                          }
                          size="sm"
                          variant="outline"
                        >
                          Ubah
                        </Button>
                        <DeleteProductButton productId={product.id} />
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell
                  className="py-10 text-center text-muted-foreground"
                  colSpan={6}
                >
                  Belum ada produk.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
