import { createContactFormToken } from "@/lib/contact-antispam"

export const dynamic = "force-dynamic"

export async function GET() {
  const token = createContactFormToken()
  return Response.json(
    { token },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  )
}
