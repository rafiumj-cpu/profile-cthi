import { CompanyProfileForm } from "@/components/company-profile-form"
import { TeamMemberManager } from "@/components/team-member-manager"
import { requireStaff } from "@/lib/auth"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export default async function CompanyProfileAdminPage() {
  await requireStaff()
  const supabase = await createSupabaseServerClient()
  const [
    { data: profile, error: profileError },
    { data: members, error: membersError },
  ] = await Promise.all([
    supabase.from("company_profile").select("*").eq("id", 1).single(),
    supabase
      .from("team_members")
      .select("id, name, position, bio, photo_url, sort_order")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
  ])

  if (profileError) {
    console.error("Failed to load company profile in admin", profileError)
    throw new Error("Profil company tidak dapat dimuat.")
  }

  if (membersError) {
    console.error("Failed to load team members in admin", membersError)
    throw new Error("Data anggota tim tidak dapat dimuat.")
  }

  return (
    <section className="space-y-10">
      <header>
        <h1 className="font-heading text-2xl font-semibold">
          Pengelolaan Tentang
        </h1>
        <p className="mt-1 text-muted-foreground">
          Kelola profil, visi-misi, sejarah, founder, dan anggota tim untuk
          halaman Tentang.
        </p>
      </header>
      <CompanyProfileForm profile={profile} />
      <section className="space-y-4">
        <div>
          <h2 className="font-heading text-xl font-semibold">Anggota tim</h2>
          <p className="text-sm text-muted-foreground">
            Atur nama, jabatan, bio, foto, dan urutan tampil anggota.
          </p>
        </div>
        <TeamMemberManager members={members} />
      </section>
    </section>
  )
}
