import { notFound } from "next/navigation"
import { z } from "zod"

import { ActivityForm } from "@/components/activity-form"
import { requireStaff } from "@/lib/auth"
import { createSupabaseServerClient } from "@/lib/supabase/server"

const activityStatusSchema = z.enum(["draft", "published"])

export default async function EditActivityPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireStaff()
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()

  const supabase = await createSupabaseServerClient()
  const [
    { data: activity, error: activityError },
    { data: rows, error: photosError },
  ] = await Promise.all([
    supabase
      .from("activities")
      .select(
        "id,title,slug,event_date,location,description,cover_url,video_url,status"
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("activity_photos")
      .select("photo_path,caption,sort_order")
      .eq("activity_id", id)
      .order("sort_order", { ascending: true }),
  ])

  if (activityError) {
    console.error("Failed to load activity for editing", activityError)
    throw new Error("Kegiatan tidak dapat dimuat.")
  }
  if (photosError) {
    console.error("Failed to load activity photos", photosError)
    throw new Error("Foto kegiatan tidak dapat dimuat.")
  }
  if (!activity) notFound()
  const status = activityStatusSchema.safeParse(activity.status)
  if (!status.success) {
    console.error("Stored activity has invalid status", status.error)
    throw new Error("Status kegiatan tidak valid.")
  }

  const photos = rows.map((photo) => ({
    path: photo.photo_path,
    url: supabase.storage.from("media").getPublicUrl(photo.photo_path).data
      .publicUrl,
    caption: photo.caption ?? "",
    sort_order: photo.sort_order,
  }))
  const coverPhoto = photos.find((photo) => {
    const url = supabase.storage.from("media").getPublicUrl(photo.path)
      .data.publicUrl
    return url === activity.cover_url
  })

  return (
    <section className="space-y-8">
      <header>
        <h1 className="font-heading text-2xl font-semibold">Ubah kegiatan</h1>
        <p className="mt-1 text-muted-foreground">
          Perbarui informasi dan dokumentasi kegiatan.
        </p>
      </header>
      <ActivityForm
        activity={{ ...activity, status: status.data }}
        coverPath={coverPhoto?.path ?? ""}
        photos={photos}
      />
    </section>
  )
}
