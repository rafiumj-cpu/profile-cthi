"use client"

import { createBrowserClient } from "@supabase/ssr"

import { getSupabasePublicEnv } from "@/lib/env"
import { fetchWithRetry } from "@/lib/supabase/fetch-retry"

export function createSupabaseBrowserClient() {
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } =
    getSupabasePublicEnv()

  return createBrowserClient(
    NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      global: {
        fetch: fetchWithRetry,
      },
    }
  )
}
