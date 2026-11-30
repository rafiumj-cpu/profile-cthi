import { CompanyAboutGalleryForm } from "../_components/company-about-gallery-form"
import { getAdminCompanyProfile } from "../queries"

export default async function CompanyAboutGalleryAdminPage() {
  const profile = await getAdminCompanyProfile()

  return (
    <section className="space-y-6">
      <header>
        <h1 className="font-heading text-2xl font-semibold">Galeri Tentang</h1>
        <p className="mt-1 text-muted-foreground">
          Kelola foto slideshow pada bagian “Tentang” di halaman utama.
        </p>
      </header>
      <CompanyAboutGalleryForm initialGallery={profile.about_gallery} />
    </section>
  )
}
