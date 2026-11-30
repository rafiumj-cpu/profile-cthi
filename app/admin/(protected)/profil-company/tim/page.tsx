import { TeamMemberManager } from "../_components/team-member-manager"
import { getAdminTeamMembers } from "../queries"

export default async function CompanyTeamAdminPage() {
  const members = await getAdminTeamMembers()

  return (
    <section className="space-y-6">
      <header>
        <h1 className="font-heading text-2xl font-semibold">Anggota Tim</h1>
        <p className="mt-1 text-muted-foreground">
          Kelola daftar anggota tim yang ditampilkan pada halaman Tentang.
        </p>
      </header>
      <TeamMemberManager members={members} />
    </section>
  )
}
