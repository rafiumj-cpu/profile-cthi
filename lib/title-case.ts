const INDONESIAN_MINOR_WORDS = new Set([
  "agar",
  "atas",
  "atau",
  "bagi",
  "bawah",
  "bila",
  "dalam",
  "dan",
  "dari",
  "dengan",
  "di",
  "hingga",
  "jika",
  "karena",
  "ke",
  "ketika",
  "namun",
  "oleh",
  "pada",
  "saat",
  "sampai",
  "sebagai",
  "secara",
  "serta",
  "supaya",
  "tanpa",
  "tentang",
  "tetapi",
  "untuk",
  "yang",
])

const KNOWN_ACRONYMS = new Set([
  "BPOM",
  "CTHI",
  "CV",
  "EC",
  "GMO",
  "HPT",
  "KCL",
  "KTP",
  "NPK",
  "PH",
  "POC",
  "PT",
  "RI",
  "SNI",
  "SOP",
  "SPP",
  "TSP",
  "UMKM",
  "ZA",
])

function capitalizeSegment(segment: string, forceCapitalize: boolean): string {
  const match = /^([^A-Za-zÀ-ÖØ-öø-ÿ0-9]*)([A-Za-zÀ-ÖØ-öø-ÿ0-9]+)(.*)$/.exec(
    segment
  )
  if (!match) return segment

  const [, prefix, core, suffix] = match
  const upper = core.toUpperCase()
  if (KNOWN_ACRONYMS.has(upper)) {
    return `${prefix}${upper}${suffix}`
  }

  const lower = core.toLowerCase()
  if (!forceCapitalize && INDONESIAN_MINOR_WORDS.has(lower)) {
    return `${prefix}${lower}${suffix}`
  }

  return `${prefix}${lower.charAt(0).toUpperCase()}${lower.slice(1)}${suffix}`
}

export function formatTitleCase(input: string): string {
  const normalized = input.trim().replace(/\s+/g, " ")
  if (!normalized) return ""

  const tokens = normalized.split(" ")
  const isAllCapsSentence =
    tokens.length > 1 && !/[a-zà-öø-ÿ]/.test(normalized)

  return tokens
    .map((token, index) => {
      const prevToken = index > 0 ? tokens[index - 1] : ""
      const isFirstOrLast = index === 0 || index === tokens.length - 1
      const afterBreak = /[:—–/\-]$/.test(prevToken)
      const forceCapitalize = isFirstOrLast || afterBreak

      const parts = token.split("-")
      return parts
        .map((part, partIndex) => {
          const cleanAlpha = part.replace(/[^A-Za-z]/g, "")
          const isShortUpperAcronym =
            !isAllCapsSentence &&
            cleanAlpha.length >= 2 &&
            cleanAlpha.length <= 5 &&
            cleanAlpha === cleanAlpha.toUpperCase() &&
            /[A-Z]/.test(cleanAlpha)

          if (isShortUpperAcronym) {
            return part
          }

          return capitalizeSegment(
            part,
            partIndex === 0 ? forceCapitalize : true
          )
        })
        .join("-")
    })
    .join(" ")
}
