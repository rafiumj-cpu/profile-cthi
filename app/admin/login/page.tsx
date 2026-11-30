import { getCompanyProfile } from "@/lib/company"

import { LoginForm } from "../_components/login-form"

export default async function AdminLoginPage() {
  const profile = await getCompanyProfile()
  const companyName = profile.name || "CompCTHI"

  return (
    <main className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_10%_10%,rgb(152_207_147/22%),transparent_34%),radial-gradient(ellipse_at_92%_88%,rgb(4_67_15/12%),transparent_36%),#f6f8f5] p-6 font-outfit md:p-10 dark:bg-[radial-gradient(ellipse_at_10%_10%,rgb(152_207_147/12%),transparent_34%),#0c110e] [&>*]:relative [&>*]:z-[1]">
      <div className="w-full max-w-4xl">
        <LoginForm companyName={companyName} logoUrl={profile.logo_url} />
      </div>
    </main>
  )
}
