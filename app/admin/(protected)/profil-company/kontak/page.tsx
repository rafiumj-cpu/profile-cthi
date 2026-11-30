import { CompanyContactForm } from "../_components/company-contact-form"
import { getAdminCompanyProfile } from "../queries"

export default async function CompanyContactAdminPage() {
  const profile = await getAdminCompanyProfile()

  return (
    <section className="space-y-6">
      <header>
        <h1 className="font-heading text-2xl font-semibold">Kontak</h1>
        <p className="mt-1 text-muted-foreground">
          Kelola email, telepon, WhatsApp, alamat, dan tautan media sosial
          perusahaan.
        </p>
      </header>
      <CompanyContactForm profile={profile} />
    </section>
  )
}
