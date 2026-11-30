"use client"

import Image from "next/image"
import Link from "next/link"
import { Menu, X } from "lucide-react"
import { useEffect, useState } from "react"

import { ThemeModeSwitch } from "@/components/theme-mode-switch"

const navigation = [
  { label: "Beranda", href: "#beranda", id: "beranda" },
  { label: "Tentang", href: "#tentang", id: "tentang" },
  { label: "Layanan", href: "#layanan", id: "layanan" },
  { label: "Produk", href: "#produk", id: "produk" },
  { label: "Kegiatan", href: "#kegiatan", id: "kegiatan" },
  { label: "Artikel", href: "#artikel", id: "artikel" },
]

export function HomepageHeader({
  companyName,
  logoUrl,
}: {
  companyName: string
  logoUrl: string | null
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeId, setActiveId] = useState("beranda")

  useEffect(() => {
    if (!menuOpen) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [menuOpen])

  useEffect(() => {
    const sections = navigation
      .map(({ id }) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (!sections.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top) -
              Math.abs(b.boundingClientRect.top)
          )
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id)
        }
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: 0 }
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return (
    <header className="sticky top-0 z-50 px-2.5 pt-[max(10px,env(safe-area-inset-top,0px))] sm:px-4 sm:pt-3">
      <nav
        aria-label="Navigasi utama"
        className="relative mx-auto flex min-h-[64px] w-full items-center justify-between gap-5 rounded-2xl border border-white/12 bg-[#0f3d2e]/92 px-5 text-white shadow-[0_12px_36px_rgb(4_32_18/22%)] backdrop-blur-md sm:min-h-[70px] sm:rounded-[22px] sm:px-8 lg:px-12"
      >
        <Link
          aria-label={`${companyName}, beranda`}
          className="flex min-w-0 items-center gap-3 text-white max-[560px]:gap-[9px]"
          href="#beranda"
          onClick={() => {
            setActiveId("beranda")
            setMenuOpen(false)
          }}
        >
          <span className="relative grid size-10 flex-[0_0_40px] place-items-center overflow-hidden rounded-full bg-white text-[1.05rem] font-bold text-[#04430f] sm:size-11 sm:flex-[0_0_44px] [&_img]:size-full [&_img]:object-cover">
            {logoUrl ? (
              <Image alt="" fill sizes="44px" src={logoUrl} />
            ) : (
              <span aria-hidden="true">C</span>
            )}
          </span>
          <span className="flex min-w-0 flex-col leading-[1.2]">
            <strong className="truncate text-[0.95rem] tracking-[0.045em] max-[560px]:line-clamp-2 max-[560px]:text-[0.82rem] max-[560px]:leading-tight max-[560px]:text-clip max-[560px]:whitespace-normal sm:text-base">
              {companyName}
            </strong>
            <small className="mt-0.5 max-w-[205px] text-[0.65rem] tracking-[0.04em] opacity-80 max-[560px]:max-w-[175px] max-[560px]:text-[0.58rem]">
              Clinic Tanaman Hortikultura Indonesia
            </small>
          </span>
        </Link>

        <div
          className={`flex items-center gap-[clamp(14px,2.2vw,30px)] text-[0.94rem] max-[1000px]:gap-[14px] max-[1000px]:text-[0.86rem] max-[760px]:absolute max-[760px]:inset-x-0 max-[760px]:top-[calc(100%+8px)] max-[760px]:flex-col max-[760px]:items-stretch max-[760px]:gap-0 max-[760px]:rounded-[20px] max-[760px]:border max-[760px]:border-white/15 max-[760px]:bg-[#073a10] max-[760px]:px-4 max-[760px]:py-2 max-[760px]:shadow-[0_18px_40px_rgb(0_0_0/24%)] max-[760px]:transition-[opacity,transform] max-[760px]:duration-[180ms] max-[760px]:ease-out ${
            menuOpen
              ? "max-[760px]:pointer-events-auto max-[760px]:visible max-[760px]:translate-y-0 max-[760px]:opacity-100"
              : "max-[760px]:pointer-events-none max-[760px]:invisible max-[760px]:-translate-y-2 max-[760px]:opacity-0"
          }`}
          id="home-navigation"
        >
          {navigation.map((item) => {
            const isCurrent = activeId === item.id
            return (
              <Link
                aria-current={isCurrent ? "page" : undefined}
                className={`whitespace-nowrap transition-opacity duration-[180ms] ease-out hover:opacity-100 max-[760px]:border-b max-[760px]:border-white/12 max-[760px]:px-1 max-[760px]:py-[13px] max-[760px]:text-[0.98rem] ${
                  isCurrent
                    ? "font-semibold opacity-100 before:mr-2 before:inline-block before:size-[5px] before:rounded-full before:bg-[#98cf93] before:align-middle before:content-[''] max-[760px]:before:mr-2.5"
                    : "opacity-84"
                }`}
                href={item.href}
                key={item.href}
                onClick={() => {
                  setActiveId(item.id)
                  setMenuOpen(false)
                }}
              >
                {item.label}
              </Link>
            )
          })}
          <Link
            className="hidden whitespace-nowrap max-[760px]:mt-2.5 max-[760px]:mb-1 max-[760px]:block max-[760px]:rounded-full max-[760px]:border-0 max-[760px]:bg-[#dff4dc] max-[760px]:px-4 max-[760px]:py-3 max-[760px]:text-center max-[760px]:font-semibold max-[760px]:text-[#06260c]"
            href="/kontak"
            onClick={() => setMenuOpen(false)}
          >
            Hubungi Kami
          </Link>
          <div className="hidden items-center justify-between border-t border-white/15 py-3 text-sm text-white max-[760px]:flex">
            <span>Tema tampilan</span>
            <ThemeModeSwitch />
          </div>
        </div>

        <Link
          className="inline-flex flex-none items-center gap-2 rounded-full bg-[#dff4dc] px-[18px] py-2.5 text-[0.88rem] font-semibold text-[#06260c] transition-[transform,background-color] duration-[180ms] ease-out hover:-translate-y-0.5 hover:bg-[#c9ecc5] max-[1000px]:px-[14px] max-[1000px]:py-2 max-[1000px]:text-[0.82rem] max-[760px]:hidden"
          href="/kontak"
        >
          Hubungi Kami <span aria-hidden="true">↗</span>
        </Link>

        <div className="max-[760px]:hidden">
          <ThemeModeSwitch />
        </div>

        <button
          aria-controls="home-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="hidden cursor-pointer items-center justify-center rounded-full border border-white/35 bg-transparent text-white max-[760px]:inline-flex max-[760px]:size-10 max-[760px]:flex-[0_0_40px]"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          {menuOpen ? (
            <X aria-hidden="true" size={20} />
          ) : (
            <Menu aria-hidden="true" size={20} />
          )}
        </button>
      </nav>
    </header>
  )
}
