import "server-only"

import { createClient } from "@supabase/supabase-js"
import { z } from "zod"

import { getSupabasePublicEnv } from "@/lib/env"
import { fetchWithRetry } from "@/lib/supabase/fetch-retry"

const serviceRoleEnvSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
})

export function createSupabaseAdminClient() {
  const { NEXT_PUBLIC_SUPABASE_URL } = getSupabasePublicEnv()
  const { SUPABASE_SERVICE_ROLE_KEY } = serviceRoleEnvSchema.parse({
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  })

  return createClient(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    global: {
      fetch: fetchWithRetry,
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
