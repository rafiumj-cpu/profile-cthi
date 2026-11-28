import Link from "next/link"

import { AdminNavigation } from "@/components/admin-navigation"
import { logout } from "@/app/admin/actions"
import { Button } from "@/components/ui/button"
import { requireStaff } from "@/lib/auth"

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const staff = await requireStaff()

  return (
    <div className="min-h-svh bg-[radial-gradient(ellipse_at_100%_0%,rgb(152_207_147/10%),transparent_35%),#f6f8f5] font-outfit dark:bg-[#0c110e]">
      <header className="bg-[radial-gradient(ellipse_at_100%_0%,rgb(152_207_147/18%),transparent_42%),#04430f] text-white">
        <div className="mx-auto w-[min(100%-48px,1200px)] max-[760px]:w-[calc(100%-36px)] max-[560px]:w-[calc(100%-32px)]">
          <div className="flex min-h-[76px] items-center justify-between gap-4 max-[760px]:min-h-[68px] max-[560px]:gap-2">
            <div className="min-w-0">
              <Link
                className="inline-flex items-center gap-[9px] text-[1.08rem] font-semibold tracking-[0.02em] text-white max-[560px]:gap-1.5 max-[560px]:text-[0.98rem]"
                href="/admin"
              >
                CompCTHI{" "}
                <span className="rounded-full border border-white/26 px-[7px] py-[3px] text-[0.57rem] tracking-[0.12em] text-[#dff4dc]">
                  ADMIN
                </span>
              </Link>
              <p className="mt-0.5 text-[0.75rem] text-white/72 max-[560px]:max-w-[58vw] max-[560px]:text-[0.68rem]">
                {staff.full_name} ·{" "}
                {staff.role === "super_admin" ? "Super Admin" : "Editor"}
              </p>
            </div>
            <form action={logout}>
              <Button
                className="border-white/35 bg-white/8 text-white hover:bg-white/16 hover:text-white dark:border-white/35 dark:bg-white/8 dark:hover:bg-white/16"
                size="sm"
                variant="outline"
              >
                Keluar
              </Button>
            </form>
          </div>
          <AdminNavigation isSuperAdmin={staff.role === "super_admin"} />
        </div>
      </header>
      <main className="mx-auto w-[min(100%-48px,1200px)] pt-[clamp(24px,4vw,44px)] pb-16 max-[760px]:w-[calc(100%-36px)] max-[560px]:w-[calc(100%-32px)] max-[560px]:pt-6 [&>section]:min-w-0 [&_form:not([action])]:min-w-0 [&_h1]:text-[clamp(1.55rem,3vw,2rem)] [&_h1]:tracking-[-0.03em] [&_h2]:tracking-[-0.02em] [&_input]:max-w-full [&_input]:min-w-0 [&_select]:max-w-full [&_select]:min-w-0 [&_textarea]:max-w-full [&_textarea]:min-w-0 [&>section>div>p]:leading-[1.65] [&>section>header_p]:leading-[1.65] max-[560px]:[&>section>header]:items-stretch max-[560px]:[&>section>header>div:last-child]:max-w-full max-[560px]:[&>section>header_button]:max-w-full max-[560px]:[&>section>header_button]:whitespace-normal max-[560px]:[&>section>header_[data-slot='button']]:max-w-full max-[560px]:[&>section>header_[data-slot='button']]:whitespace-normal">
        {children}
      </main>
    </div>
  )
}
