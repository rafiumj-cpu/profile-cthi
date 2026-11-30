import { requireStaff } from "@/lib/auth"
import { onionPriceBoardSchema } from "@/lib/onion-prices"
import { createSupabaseServerClient } from "@/lib/supabase/server"

import { OnionPriceManager } from "./_components/onion-price-manager"

export default async function AdminOnionPricesPage() {
  await requireStaff()
  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase
    .from("daily_onion_prices")
    .select("published_date,source_location,items,updated_at")
    .eq("id", 1)
    .single()

  if (error) {
    console.error("Failed to load daily onion prices in admin", error)
    throw new Error("Data harga bawang tidak dapat dimuat.")
  }

  const parsed = onionPriceBoardSchema.safeParse(data)
  if (!parsed.success) {
    console.error(
      "Admin daily onion prices have an invalid shape",
      parsed.error
    )
    throw new Error("Data harga bawang memiliki format yang tidak valid.")
  }

  return (
    <section className="space-y-6">
      <header>
        <h1 className="font-heading text-2xl font-semibold">
          Harga Bawang Merah
        </h1>
        <p className="mt-1 text-muted-foreground">
          Perbarui harga harian yang ditampilkan pada beranda. Editor dan super
          admin dapat mengelola daftar ini.
        </p>
      </header>
      <div className="rounded-xl border bg-card p-4 shadow-[0_10px_28px_rgb(20_32_26/4%)] sm:p-6">
        <OnionPriceManager
          board={parsed.data}
          todayDate={new Intl.DateTimeFormat("sv-SE", {
            timeZone: "Asia/Jakarta",
          }).format(new Date())}
        />
      </div>
    </section>
  )
}
