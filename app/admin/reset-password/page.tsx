import {
  PasswordResetRequestForm,
  PasswordUpdateForm,
} from "../_components/password-reset-form"
import { requireStaff } from "@/lib/auth"

type ResetPasswordPageProps = {
  searchParams: Promise<{ mode?: string; error?: string }>
}

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const { mode, error } = await searchParams
  const updatingPassword = mode === "update"

  if (updatingPassword) {
    await requireStaff()
  }

  return (
    <main className="auth-backdrop relative isolate flex min-h-svh items-center justify-center overflow-hidden p-6 font-outfit [&>*]:relative [&>*]:z-[1]">
      <div className="w-full max-w-md space-y-4">
        {error ? (
          <p className="text-center text-sm text-destructive" role="alert">
            Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan baru.
          </p>
        ) : null}
        {updatingPassword ? (
          <PasswordUpdateForm />
        ) : (
          <PasswordResetRequestForm />
        )}
      </div>
    </main>
  )
}
