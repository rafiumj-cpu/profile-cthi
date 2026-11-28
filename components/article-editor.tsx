"use client"

import ImageExtension from "@tiptap/extension-image"
import type { JSONContent } from "@tiptap/core"
import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { useState } from "react"

import { uploadArticleImage } from "@/app/admin/(protected)/artikel/actions"
import { Button } from "@/components/ui/button"

export type ArticleEditorContent = JSONContent

export function ArticleEditor({
  initialContent,
  onChange,
}: {
  initialContent: ArticleEditorContent
  onChange: (content: ArticleEditorContent) => void
}) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const editor = useEditor({
    extensions: [StarterKit, ImageExtension],
    content: initialContent,
    immediatelyRender: false,
    onUpdate({ editor: updatedEditor }) {
      onChange(updatedEditor.getJSON())
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-sm min-h-72 max-w-none p-4 outline-none focus:outline-none dark:prose-invert",
      },
    },
  })

  async function handleImageUpload(file: File | undefined) {
    if (!file || !editor) {
      return
    }

    setError("")
    setUploading(true)
    const formData = new FormData()
    formData.set("image", file)
    try {
      const result = await uploadArticleImage(formData)
      if (result.error || !result.url) {
        setError(result.error ?? "Gambar tidak dapat diunggah.")
        return
      }

      editor.chain().focus().setImage({ src: result.url, alt: file.name }).run()
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="overflow-hidden rounded-md border">
      <div className="flex flex-wrap gap-1 border-b bg-muted/40 p-2">
        <Button
          aria-label="Tebal"
          aria-pressed={editor?.isActive("bold") ?? false}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleBold().run()}
          size="sm"
          type="button"
          variant={editor?.isActive("bold") ? "secondary" : "ghost"}
        >
          Tebal
        </Button>
        <Button
          aria-label="Miring"
          aria-pressed={editor?.isActive("italic") ?? false}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          size="sm"
          type="button"
          variant={editor?.isActive("italic") ? "secondary" : "ghost"}
        >
          Miring
        </Button>
        <Button
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          size="sm"
          type="button"
          variant={editor?.isActive("bulletList") ? "secondary" : "ghost"}
        >
          Daftar
        </Button>
        <Button
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          size="sm"
          type="button"
          variant={editor?.isActive("orderedList") ? "secondary" : "ghost"}
        >
          Daftar bernomor
        </Button>
        <label className="inline-flex h-8 cursor-pointer items-center rounded-md px-2.5 text-sm font-medium hover:bg-muted">
          {uploading ? "Mengunggah..." : "Sisipkan gambar"}
          <input
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={uploading || !editor}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0]
              void handleImageUpload(file)
              event.currentTarget.value = ""
            }}
            type="file"
          />
        </label>
      </div>
      <EditorContent editor={editor} />
      <div className="flex items-center justify-between border-t px-4 py-2 text-xs text-muted-foreground">
        <span>Gambar JPG, PNG, atau WebP, maksimal 5 MB.</span>
        {error ? (
          <span aria-live="polite" className="text-destructive" role="alert">
            {error}
          </span>
        ) : null}
      </div>
    </div>
  )
}
