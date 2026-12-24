import { requireStaff } from "@/lib/auth"

export default async function CompanyProfileProtectedLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireStaff("super_admin")
  return children
}
