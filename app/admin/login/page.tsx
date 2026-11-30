import { getCompanyProfile } from "@/lib/company"

import { LoginForm } from "../_components/login-form"

export default async function AdminLoginPage() {
  const profile = await getCompanyProfile()
  const companyName = profile.name || "CompCTHI"

  return (
    <main className="auth-backdrop relative isolate flex min-h-svh items-center justify-center overflow-hidden p-6 font-outfit md:p-10 [&>*]:relative [&>*]:z-[1]">
      <div className="w-full max-w-4xl">
        <LoginForm companyName={companyName} logoUrl={profile.logo_url} />
      </div>
    </main>
  )
}
