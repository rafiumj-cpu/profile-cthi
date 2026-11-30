import { CompanyProfileSectionForm } from "../_components/company-profile-section-form"
import { getAdminCompanyProfile } from "../queries"

export default async function CompanyProfileSectionAdminPage() {
  const profile = await getAdminCompanyProfile()

  return (
    <section className="space-y-6">
      <header>
        <h1 className="font-heading text-2xl font-semibold">Profil</h1>
        <p className="mt-1 text-muted-foreground">
          Kelola visi, misi, dan sejarah perusahaan untuk halaman Tentang.
        </p>
      </header>
      <CompanyProfileSectionForm profile={profile} />
    </section>
  )
}
