import {
  AdminUserTable,
  InviteAdminForm,
} from "./_components/admin-user-management"
import { requireStaff } from "@/lib/auth"
import { createSupabaseAdminClient } from "@/lib/supabase/admin"

export default async function AdminUsersPage() {
  const currentUser = await requireStaff("super_admin")
  const supabase = createSupabaseAdminClient()
  const [
    { data: profiles, error: profilesError },
    { data: authUsers, error: authUsersError },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, role, is_active")
      .order("created_at", { ascending: false }),
    supabase.auth.admin.listUsers({ page: 1, perPage: 100 }),
  ])

  if (profilesError) {
    console.error("Failed to load admin profiles", profilesError)
    throw new Error("Unable to load admin users.")
  }

  if (authUsersError) {
    console.error("Failed to load auth users", authUsersError)
    throw new Error("Unable to load admin user email addresses.")
  }

  const emailById = new Map(
    authUsers.users.map((user) => [user.id, user.email ?? ""])
  )
  const users = profiles.map((profile) => ({
    ...profile,
    email: emailById.get(profile.id) ?? "",
  }))

  return (
    <section className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Kelola pengguna</h1>
        <p className="mt-1 text-muted-foreground">
          Undang staf, atur role, dan nonaktifkan akses akun.
        </p>
      </div>
      <InviteAdminForm />
      <AdminUserTable currentUserId={currentUser.id} users={users} />
    </section>
  )
}
