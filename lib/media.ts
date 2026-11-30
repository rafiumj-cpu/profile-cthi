import "server-only"

import { z } from "zod"

import { getSupabasePublicEnv } from "@/lib/env"

export const IMAGE_MIME_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const

export type AllowedImageMime = keyof typeof IMAGE_MIME_EXTENSIONS

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024

export class MediaValidationError extends Error {}

export async function validateImageFile(
  value: FormDataEntryValue | null,
  options: { required?: boolean } = {}
): Promise<File | null> {
  if (value === null || typeof value === "string" || value.size === 0) {
    if (options.required) {
      throw new MediaValidationError("Pilih gambar terlebih dahulu.")
    }
    return null
  }

  if (
    !(value instanceof File) ||
    !Object.hasOwn(IMAGE_MIME_EXTENSIONS, value.type) ||
    value.size > MAX_IMAGE_BYTES
  ) {
    throw new MediaValidationError(
      "Pilih gambar JPG, PNG, atau WebP maksimal 5 MB."
    )
  }

  const signature = new Uint8Array(await value.slice(0, 12).arrayBuffer())
  const isJpeg =
    value.type === "image/jpeg" &&
    signature[0] === 0xff &&
    signature[1] === 0xd8 &&
    signature[2] === 0xff
  const isPng =
    value.type === "image/png" &&
    signature[0] === 0x89 &&
    signature[1] === 0x50 &&
    signature[2] === 0x4e &&
    signature[3] === 0x47 &&
    signature[4] === 0x0d &&
    signature[5] === 0x0a &&
    signature[6] === 0x1a &&
    signature[7] === 0x0a
  const isWebp =
    value.type === "image/webp" &&
    String.fromCharCode(...signature.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...signature.slice(8, 12)) === "WEBP"

  if (!isJpeg && !isPng && !isWebp) {
    throw new MediaValidationError(
      "Isi file bukan gambar JPG, PNG, atau WebP yang valid."
    )
  }

  return value
}

export function getImageExtension(file: File) {
  return IMAGE_MIME_EXTENSIONS[file.type as AllowedImageMime]
}

export function extractMediaStoragePath(
  publicUrl: string | null,
  folder: "company" | "articles" | "activities" | "products"
) {
  if (!publicUrl) {
    return null
  }

  const parsedUrl = z.url().safeParse(publicUrl)
  if (!parsedUrl.success) {
    return null
  }

  const url = new URL(parsedUrl.data)
  const { NEXT_PUBLIC_SUPABASE_URL } = getSupabasePublicEnv()
  const prefix = "/storage/v1/object/public/media/"
  if (
    url.origin !== new URL(NEXT_PUBLIC_SUPABASE_URL).origin ||
    !url.pathname.startsWith(prefix)
  ) {
    return null
  }

  const path = url.pathname.slice(prefix.length)
  if (!path.startsWith(`${folder}/`) || path.includes("%")) {
    return null
  }

  if (folder === "activities" || folder === "products") {
    const strictPattern = new RegExp(
      `^${folder}/[0-9a-f-]{36}/[0-9a-f-]{36}\\.(jpg|png|webp)$`,
      "i"
    )
    return strictPattern.test(path) ? path : null
  }

  return path
}
