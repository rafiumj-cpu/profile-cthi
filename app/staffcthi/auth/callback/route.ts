import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"

import { createSupabaseServerClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code")
  const tokenHash = request.nextUrl.searchParams.get("token_hash")
  const type = request.nextUrl.searchParams.get("type")
  const otpType = z.enum(["email", "invite", "recovery"]).safeParse(type)

  if (!code && (!tokenHash || !otpType.success)) {
    return NextResponse.redirect(
      new URL("/staffcthi/reset-password?error=invalid-link", request.url)
    )
  }

  const supabase = await createSupabaseServerClient()
  let verificationError: Error | null

  if (code) {
    verificationError = (await supabase.auth.exchangeCodeForSession(code)).error
  } else if (tokenHash && otpType.success) {
    verificationError = (
      await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: otpType.data,
      })
    ).error
  } else {
    return NextResponse.redirect(
      new URL("/staffcthi/reset-password?error=invalid-link", request.url)
    )
  }

  if (verificationError) {
    console.error(
      "Failed to verify admin invitation or recovery link",
      verificationError
    )
    return NextResponse.redirect(
      new URL("/staffcthi/reset-password?error=invalid-link", request.url)
    )
  }

  return NextResponse.redirect(
    new URL("/staffcthi/reset-password?mode=update", request.url)
  )
}
