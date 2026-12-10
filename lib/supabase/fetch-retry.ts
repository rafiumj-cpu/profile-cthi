const MAX_IDEMPOTENT_RETRIES = 2
const RETRY_BASE_DELAY_MS = 150

function sleep(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms)
  })
}

export function getFetchErrorDetails(error: unknown) {
  if (!(error instanceof Error)) {
    return { message: String(error), code: undefined as string | undefined }
  }
  const cause = error.cause as
    | { code?: unknown; message?: unknown }
    | undefined
  return {
    message: error.message,
    code: typeof cause?.code === "string" ? cause.code : undefined,
    causeMessage: typeof cause?.message === "string" ? cause.message : undefined,
  }
}

function isRetryableNetworkError(error: unknown) {
  if (!(error instanceof Error)) return false
  if (error.name === "AbortError") return false
  if (error instanceof TypeError) return true

  const { code } = getFetchErrorDetails(error)
  return Boolean(
    code &&
      [
        "ECONNRESET",
        "ECONNREFUSED",
        "ETIMEDOUT",
        "EPIPE",
        "EAI_AGAIN",
        "ENOTFOUND",
        "UND_ERR_CONNECT_TIMEOUT",
        "UND_ERR_SOCKET",
        "UND_ERR_HEADERS_TIMEOUT",
        "UND_ERR_BODY_TIMEOUT",
      ].includes(code)
  )
}

export async function fetchWithRetry(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const method = (
    init?.method ?? (input instanceof Request ? input.method : "GET")
  ).toUpperCase()
  const canRetry = method === "GET" || method === "HEAD"
  const maxAttempts = canRetry ? MAX_IDEMPOTENT_RETRIES + 1 : 1

  let lastError: unknown

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    if (init?.signal?.aborted) {
      return fetch(input, init)
    }

    try {
      return await fetch(input, init)
    } catch (error) {
      lastError = error
      const shouldRetry =
        canRetry &&
        attempt < maxAttempts - 1 &&
        !init?.signal?.aborted &&
        isRetryableNetworkError(error)

      if (!shouldRetry) {
        throw error
      }

      const details = getFetchErrorDetails(error)
      console.warn(
        `Retrying Supabase ${method} request (attempt ${attempt + 2}/${maxAttempts})`,
        details
      )
      await sleep(RETRY_BASE_DELAY_MS * (attempt + 1) ** 2)
    }
  }

  throw lastError
}
