"use client"

import { Moon, Sun } from "lucide-react"

import { useThemeMode } from "@/components/theme-provider"
import { Switch } from "@/components/ui/switch"

function ThemeModeSwitch() {
  const { resolvedTheme, setTheme } = useThemeMode()
  const isDark = resolvedTheme === "dark"

  return (
    <div aria-label="Tema tampilan" className="inline-flex items-center gap-2">
      <Sun aria-hidden="true" className="size-4" />
      <Switch
        aria-label={isDark ? "Beralih ke mode terang" : "Beralih ke mode gelap"}
        checked={isDark}
        onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
      />
      <Moon aria-hidden="true" className="size-4" />
    </div>
  )
}

export { ThemeModeSwitch }
