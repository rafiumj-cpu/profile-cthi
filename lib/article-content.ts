import type { JSONContent } from "@tiptap/core"

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function isJsonContent(value: unknown): value is JSONContent {
  if (!isRecord(value) || typeof value.type !== "string") {
    return false
  }
  if (value.text !== undefined && typeof value.text !== "string") {
    return false
  }
  if (
    value.content !== undefined &&
    (!Array.isArray(value.content) || !value.content.every(isJsonContent))
  ) {
    return false
  }
  if (
    value.marks !== undefined &&
    (!Array.isArray(value.marks) ||
      !value.marks.every(
        (mark) => isRecord(mark) && typeof mark.type === "string"
      ))
  ) {
    return false
  }

  return true
}

export function isArticleDocument(value: unknown): value is JSONContent {
  return (
    isJsonContent(value) &&
    value.type === "doc" &&
    Array.isArray(value.content) &&
    value.content.length > 0
  )
}
