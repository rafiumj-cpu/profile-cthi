import { Separator } from "@/components/ui/separator"
import { ThemeModeSwitch } from "@/components/theme-mode-switch"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { requireStaff } from "@/lib/auth"
import { getCompanyProfile } from "@/lib/company"

import { AdminBreadcrumb } from "./_components/admin-breadcrumb"
import { AdminSidebar } from "./_components/admin-sidebar"

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [staff, profile] = await Promise.all([
    requireStaff(),
    getCompanyProfile(),
  ])

  return (
    <SidebarProvider className="font-outfit">
      <AdminSidebar
        companyName={profile.name || "CompCTHI"}
        logoUrl={profile.logo_url}
        staff={staff}
      />
      <SidebarInset className="min-w-0 bg-muted/25">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b bg-background/95 backdrop-blur-sm transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              className="mr-2 data-vertical:h-4 data-vertical:self-auto"
              orientation="vertical"
            />
            <AdminBreadcrumb />
          </div>
          <div className="ml-auto px-4">
            <ThemeModeSwitch />
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 [&_form:not([action])]:min-w-0 [&_input]:max-w-full [&_input]:min-w-0 [&_select]:max-w-full [&_select]:min-w-0 [&_textarea]:max-w-full [&_textarea]:min-w-0 [&>section]:min-w-0">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
