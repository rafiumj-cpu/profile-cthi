import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

import { getSupabasePublicEnv } from "@/lib/env"
import { fetchWithRetry } from "@/lib/supabase/fetch-retry"

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  if (pathname === "/staffcthi/auth/callback") {
    return NextResponse.next()
  }

  const isLoginPage = pathname === "/staffcthi/login"
  const isPasswordResetUpdate =
    pathname === "/staffcthi/reset-password" &&
    request.nextUrl.searchParams.get("mode") === "update"

  if (pathname === "/staffcthi/reset-password" && !isPasswordResetUpdate) {
    return NextResponse.next()
  }

  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } =
    getSupabasePublicEnv()
  let response = NextResponse.next({ request })
  const supabase = createServerClient(
    NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      global: {
        fetch: fetchWithRetry,
      },
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value)
          })
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    if (isLoginPage || isPasswordResetUpdate) {
      return response
    }
    return NextResponse.redirect(new URL("/staffcthi/login", request.url))
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError) {
    console.error("Failed to verify admin session in proxy", userError)
    if (isLoginPage) {
      return response
    }
    throw new Error("Unable to verify the admin session.")
  }

  if (!user) {
    if (isLoginPage || isPasswordResetUpdate) {
      return response
    }
    return NextResponse.redirect(new URL("/staffcthi/login", request.url))
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", user.id)
    .maybeSingle()

  if (profileError) {
    console.error("Failed to load admin profile in proxy", profileError)
    if (isLoginPage) {
      return response
    }
    throw new Error("Unable to load the admin profile.")
  }

  if (!profile || !profile.is_active) {
    if (isLoginPage || isPasswordResetUpdate) {
      return response
    }
    const redirectResponse = NextResponse.redirect(
      new URL("/staffcthi/login", request.url)
    )
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie)
    })
    return redirectResponse
  }

  if (isLoginPage) {
    const redirectResponse = NextResponse.redirect(
      new URL("/staffcthi", request.url)
    )
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie)
    })
    return redirectResponse
  }

  const isSuperAdminOnlyPath =
    pathname === "/staffcthi/pengguna" ||
    pathname.startsWith("/staffcthi/pengguna/") ||
    pathname === "/staffcthi/profil-company" ||
    pathname.startsWith("/staffcthi/profil-company/")

  if (isSuperAdminOnlyPath && profile.role !== "super_admin") {
    return NextResponse.redirect(new URL("/staffcthi/forbidden", request.url))
  }

  return response
}

export const config = {
  matcher: ["/staffcthi/:path*"],
}
