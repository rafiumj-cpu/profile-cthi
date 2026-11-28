"use client"

import Image from "next/image"
import Link from "next/link"
import { Menu, X } from "lucide-react"
import { useState } from "react"

const navigation = [
  { label: "Beranda", href: "/" },
  { label: "Tentang", href: "/tentang" },
  { label: "Artikel", href: "/artikel" },
  { label: "Kegiatan", href: "/kegiatan" },
  { label: "Produk", href: "/produk" },
  { label: "Kontak", href: "/kontak" },
]

export function PublicHeader({
  companyName,
  logoUrl,
}: {
  companyName: string
  logoUrl?: string | null
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="relative z-20 bg-[radial-gradient(ellipse_at_100%_0%,rgb(152_207_147/18%),transparent_42%),#04430f] text-white">
      <nav
        aria-label="Navigasi utama"
        className="relative mx-auto flex min-h-[88px] w-[min(100%-48px,1200px)] items-center justify-between gap-5 max-[960px]:gap-3 max-[760px]:min-h-[74px] max-[760px]:w-[calc(100%-36px)] max-[560px]:w-[calc(100%-32px)]"
      >
        <Link
          aria-label={`${companyName}, beranda`}
          className="inline-flex min-w-0 items-center gap-[11px] text-white"
          href="/"
          onClick={() => setMenuOpen(false)}
        >
          <span className="relative grid size-[42px] flex-[0_0_42px] place-items-center overflow-hidden rounded-full bg-white text-[1.05rem] font-bold text-[#04430f] max-[560px]:size-[38px] max-[560px]:basis-[38px] [&_img]:size-full [&_img]:object-cover">
            {logoUrl ? (
              <Image alt="" fill sizes="42px" src={logoUrl} />
            ) : (
              <span aria-hidden="true">C</span>
            )}
          </span>
          <span className="flex min-w-0 flex-col">
            <strong className="overflow-hidden text-[0.97rem] font-semibold tracking-[0.035em] text-ellipsis whitespace-nowrap max-[560px]:max-w-[min(58vw,240px)] max-[560px]:text-[0.86rem]">
              {companyName}
            </strong>
            <small className="mt-[3px] text-[0.66rem] text-white/76 max-[960px]:hidden">
              Clinic Tanaman Hortikultura Indonesia
            </small>
          </span>
        </Link>

        <div
          className={`flex items-center gap-[clamp(13px,2.2vw,28px)] max-[960px]:gap-3 max-[760px]:absolute max-[760px]:inset-x-0 max-[760px]:top-[calc(100%-1px)] max-[760px]:flex-col max-[760px]:items-stretch max-[760px]:gap-0 max-[760px]:rounded-[18px] max-[760px]:border max-[760px]:border-white/14 max-[760px]:bg-[#073a10] max-[760px]:px-4 max-[760px]:py-2 max-[760px]:shadow-[0_18px_40px_rgb(0_0_0/24%)] max-[760px]:transition-[opacity,transform] max-[760px]:duration-[160ms] max-[760px]:ease-out ${
            menuOpen
              ? "max-[760px]:visible max-[760px]:pointer-events-auto max-[760px]:translate-y-0 max-[760px]:opacity-100"
              : "max-[760px]:invisible max-[760px]:pointer-events-none max-[760px]:-translate-y-1.5 max-[760px]:opacity-0"
          }`}
          id="public-navigation"
        >
          {navigation.map((item) => (
            <Link
              className="text-[0.9rem] whitespace-nowrap text-white/86 transition-colors duration-[160ms] ease-out hover:text-white max-[960px]:text-[0.83rem] max-[760px]:border-b max-[760px]:border-white/12 max-[760px]:px-1 max-[760px]:py-3 max-[760px]:text-[0.96rem] max-[760px]:last:border-b-0"
              href={item.href}
              key={item.href}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <Link
          className="inline-flex flex-none items-center gap-2 rounded-full bg-[#dff4dc] px-4 py-[11px] text-[0.85rem] font-semibold text-[#06260c] transition-[background-color,transform] duration-[160ms] ease-out hover:-translate-y-px hover:bg-[#c9ecc5] max-[760px]:hidden"
          href="/kontak"
          onClick={() => setMenuOpen(false)}
        >
          Hubungi Kami <span aria-hidden="true">↗</span>
        </Link>

        <button
          aria-controls="public-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="hidden cursor-pointer items-center justify-center rounded-full border border-white/38 bg-transparent text-white max-[760px]:inline-flex max-[760px]:size-11 max-[760px]:flex-[0_0_44px]"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          {menuOpen ? (
            <X aria-hidden="true" size={21} />
          ) : (
            <Menu aria-hidden="true" size={21} />
          )}
        </button>
      </nav>
    </header>
  )
}
