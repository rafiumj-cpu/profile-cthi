import { PublicFooter } from "@/components/public-footer"
import type { CompanyProfile } from "@/lib/company"

export function HomeFooter({
  companyName,
  profile,
}: {
  companyName: string
  profile: CompanyProfile
}) {
  return (
    <PublicFooter
      companyName={companyName}
      homeHref="#beranda"
      profile={profile}
    />
  )
}
