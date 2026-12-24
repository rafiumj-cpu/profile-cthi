import { CompanyFounderForm } from "../_components/company-founder-form"
import { getAdminCompanyProfileWithSchemaStatus } from "../queries"

export default async function CompanyFounderAdminPage() {
  const { profile, hasFounderWhatsappColumn } =
    await getAdminCompanyProfileWithSchemaStatus()

  return (
    <section className="space-y-6">
      <header>
        <h1 className="font-heading text-2xl font-semibold">Profil Founder</h1>
        <p className="mt-1 text-muted-foreground">
          Kelola nama, jabatan, WhatsApp pribadi/langsung, biografi, dan foto
          pendiri perusahaan.
        </p>
      </header>
      <CompanyFounderForm
        missingWhatsappColumn={!hasFounderWhatsappColumn}
        profile={profile}
      />
    </section>
  )
}
