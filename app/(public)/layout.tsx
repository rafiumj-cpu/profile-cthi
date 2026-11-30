import { FloatingContactButton } from "@/app/_components/floating-contact-button"
import { PublicFooter } from "@/components/public-footer"
import { PublicHeader } from "@/components/public-header"
import { getCompanyProfile } from "@/lib/company"

export default async function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const profile = await getCompanyProfile()
  const name = profile.name || "CompCTHI"

  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-bg font-outfit text-base leading-relaxed text-text antialiased">
      <PublicHeader companyName={name} logoUrl={profile.logo_url} />
      {children}
      <PublicFooter companyName={name} profile={profile} />
      <FloatingContactButton />
    </div>
  )
}
