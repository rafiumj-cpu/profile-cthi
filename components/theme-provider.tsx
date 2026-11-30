"use client"

import * as React from "react"

type Theme = "light" | "dark" | "system"
type ResolvedTheme = Exclude<Theme, "system">
type ThemeContextValue = {
  resolvedTheme: ResolvedTheme
  setTheme: (theme: ResolvedTheme) => void
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null)

function applyTheme(theme: Theme) {
  const root = document.documentElement
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
  const resolved = theme === "system" ? (prefersDark ? "dark" : "light") : theme

  root.setAttribute("data-theme", resolved)
  root.classList.toggle("dark", resolved === "dark")
  root.style.colorScheme = resolved
}

function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "theme",
}: {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}) {
  const [theme, setThemeState] = React.useState<Theme>(defaultTheme)
  const [systemPrefersDark, setSystemPrefersDark] = React.useState(false)

  React.useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")

    const sync = () => {
      const stored = window.localStorage.getItem(storageKey)
      const theme: Theme =
        stored === "light" || stored === "dark" || stored === "system"
          ? stored
          : defaultTheme
      setThemeState(theme)
      setSystemPrefersDark(mediaQuery.matches)
      applyTheme(theme)
    }

    sync()
    mediaQuery.addEventListener("change", sync)
    window.addEventListener("storage", sync)

    return () => {
      mediaQuery.removeEventListener("change", sync)
      window.removeEventListener("storage", sync)
    }
  }, [defaultTheme, storageKey])

  const setTheme = React.useCallback(
    (nextTheme: ResolvedTheme) => {
      window.localStorage.setItem(storageKey, nextTheme)
      setThemeState(nextTheme)
      applyTheme(nextTheme)
    },
    [storageKey]
  )
  const resolvedTheme =
    theme === "system" ? (systemPrefersDark ? "dark" : "light") : theme

  return (
    <ThemeContext.Provider value={{ resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

function useThemeMode() {
  const context = React.useContext(ThemeContext)
  if (!context) {
    throw new Error("useThemeMode must be used within a ThemeProvider.")
  }
  return context
}

export { ThemeProvider, useThemeMode }
