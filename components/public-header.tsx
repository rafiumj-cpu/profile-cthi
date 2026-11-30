"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { Menu, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { ThemeModeSwitch } from "@/components/theme-mode-switch"

const navigation = [
  { label: "Beranda", href: "/" },
  { label: "Tentang", href: "/tentang" },
  { label: "Produk", href: "/produk" },
  { label: "Kegiatan", href: "/kegiatan" },
  { label: "Artikel", href: "/artikel" },
  { label: "Kontak", href: "/kontak" },
]

export function PublicHeader({
  companyName,
  logoUrl,
}: {
  companyName: string
  logoUrl?: string | null
}) {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)

  const showSubtitle = !companyName.toLowerCase().includes("clinic tanaman")

  useEffect(() => {
    if (!menuOpen) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false)
      }
    }

    function onPointerDown(event: PointerEvent) {
      if (
        navRef.current &&
        event.target instanceof Node &&
        !navRef.current.contains(event.target)
      ) {
        setMenuOpen(false)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("pointerdown", onPointerDown)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("pointerdown", onPointerDown)
    }
  }, [menuOpen])

  function isActive(href: string) {
    if (href === "/") return pathname === "/"
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <header className="sticky top-0 z-50 pt-[max(8px,env(safe-area-inset-top,0px))] sm:pt-3">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Navigasi utama"
          className="relative flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-header-border bg-header-bg px-4 text-header-foreground shadow-header backdrop-blur-md sm:min-h-[60px] sm:px-6 lg:gap-4"
          ref={navRef}
        >
          <Link
            aria-label={`${companyName}, beranda`}
            className="flex min-w-0 items-center gap-2.5 text-header-foreground sm:gap-3"
            href="/"
            onClick={() => setMenuOpen(false)}
          >
            <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-badge-bg text-sm font-bold text-brand-badge-foreground sm:size-10 [&_img]:size-full [&_img]:object-cover">
              {logoUrl ? (
                <Image alt="" fill sizes="40px" src={logoUrl} />
              ) : (
                <span aria-hidden="true">C</span>
              )}
            </span>
            <span className="flex min-w-0 flex-col leading-tight">
              <strong className="truncate text-sm tracking-[0.02em] sm:text-[0.95rem]">
                {companyName}
              </strong>
              {showSubtitle ? (
                <small className="truncate text-[0.625rem] tracking-[0.03em] text-header-foreground/80 sm:text-[0.6875rem]">
                  Clinic Tanaman Hortikultura Indonesia
                </small>
              ) : null}
            </span>
          </Link>

          <div className="hidden items-center gap-5 text-sm lg:flex xl:gap-7">
            {navigation.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={`relative inline-flex items-center gap-1.5 whitespace-nowrap py-1 transition-opacity duration-150 hover:opacity-100 ${
                    active ? "font-semibold opacity-100" : "opacity-80"
                  }`}
                  href={item.href}
                  key={item.href}
                >
                  {active ? (
                    <motion.span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-hero-eyebrow"
                      layoutId="public-nav-dot"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                    />
                  ) : null}
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>

          <AnimatePresence>
            {menuOpen ? (
              <motion.div
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="absolute inset-x-0 top-[calc(100%+8px)] flex flex-col gap-2 rounded-2xl border border-header-border bg-header-drawer-bg p-2.5 text-sm shadow-elevated backdrop-blur-md lg:hidden"
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                id="public-navigation"
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="grid grid-cols-2 gap-1">
                  {navigation.map((item) => {
                    const active = isActive(item.href)
                    return (
                      <Link
                        aria-current={active ? "page" : undefined}
                        className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition hover:bg-header-foreground/10 ${
                          active
                            ? "bg-header-foreground/10 font-semibold opacity-100"
                            : "opacity-85"
                        }`}
                        href={item.href}
                        key={item.href}
                        onClick={() => setMenuOpen(false)}
                      >
                        {active ? (
                          <span
                            aria-hidden="true"
                            className="size-1.5 shrink-0 rounded-full bg-hero-eyebrow"
                          />
                        ) : null}
                        <span className="truncate">{item.label}</span>
                      </Link>
                    )
                  })}
                </div>
                <div className="flex items-center justify-between border-t border-header-border px-2.5 pt-2 pb-0.5 text-xs text-header-foreground/90">
                  <span>Tema tampilan</span>
                  <ThemeModeSwitch />
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <div className="hidden lg:block">
              <ThemeModeSwitch />
            </div>

            <button
              aria-controls="public-navigation"
              aria-expanded={menuOpen}
              aria-label={
                menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
              }
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-header-foreground/30 bg-header-foreground/5 text-header-foreground transition-colors hover:bg-header-foreground/15 lg:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              type="button"
            >
              {menuOpen ? (
                <X aria-hidden="true" size={18} />
              ) : (
                <Menu aria-hidden="true" size={18} />
              )}
            </button>
          </div>
        </nav>
      </div>
    </header>
  )
}
