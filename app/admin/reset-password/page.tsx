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
    <main className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_10%_10%,rgb(152_207_147/22%),transparent_34%),radial-gradient(ellipse_at_92%_88%,rgb(4_67_15/12%),transparent_36%),#f6f8f5] p-6 font-outfit dark:bg-[radial-gradient(ellipse_at_10%_10%,rgb(152_207_147/12%),transparent_34%),#0c110e] [&>*]:relative [&>*]:z-[1]">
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
