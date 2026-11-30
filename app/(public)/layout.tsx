import { PublicFooter } from "@/components/public-footer"
import { PublicHeader } from "@/components/public-header"
import { getCompanyProfile } from "@/lib/company"

export default async function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const profile = await getCompanyProfile()
  const name = profile.name || "CompCTHI"

  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-white font-outfit text-base leading-relaxed text-[#14201a] antialiased dark:bg-[#0c110e] dark:text-[#e9f0ea]">
      <PublicHeader companyName={name} logoUrl={profile.logo_url} />
      {children}
      <PublicFooter companyName={name} profile={profile} />
    </div>
  )
}
