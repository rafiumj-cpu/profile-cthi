import { CompanyIdentityForm } from "../_components/company-identity-form"
import { getAdminCompanyProfile } from "../queries"

export default async function CompanyIdentityAdminPage() {
  const profile = await getAdminCompanyProfile()

  return (
    <section className="space-y-6">
      <header>
        <h1 className="font-heading text-2xl font-semibold">Identitas</h1>
        <p className="mt-1 text-muted-foreground">
          Kelola nama perusahaan, tagline, deskripsi singkat, dan logo resmi.
        </p>
      </header>
      <CompanyIdentityForm profile={profile} />
    </section>
  )
}
