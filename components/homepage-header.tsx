"use client"

import Image from "next/image"
import Link from "next/link"
import { Menu, X } from "lucide-react"
import { useState } from "react"

const navigation = [
  { label: "Beranda", href: "#beranda" },
  { label: "Tentang", href: "#tentang" },
  { label: "Layanan", href: "#layanan" },
  { label: "Produk", href: "#produk" },
  { label: "Kegiatan", href: "#kegiatan" },
  { label: "Artikel", href: "#artikel" },
]

export function HomepageHeader({
  companyName,
  logoUrl,
}: {
  companyName: string
  logoUrl: string | null
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav
      aria-label="Navigasi utama"
      className="relative z-[5] flex min-h-[72px] items-center justify-between gap-5 lg:min-h-[82px]"
    >
      <Link
        aria-label={`${companyName}, beranda`}
        className="flex min-w-0 items-center gap-3 text-white max-[560px]:gap-[9px]"
        href="#beranda"
        onClick={() => setMenuOpen(false)}
      >
        <span className="relative grid size-11 flex-[0_0_44px] place-items-center overflow-hidden rounded-full bg-white text-[1.15rem] font-bold text-[#04430f] max-[560px]:size-10 max-[560px]:basis-10 [&_img]:size-full [&_img]:object-cover">
          {logoUrl ? (
            <Image
              alt=""
              fill
              sizes="44px"
              src={logoUrl}
            />
          ) : (
            <span aria-hidden="true">C</span>
          )}
        </span>
        <span className="flex flex-col leading-[1.2]">
          <strong className="text-base tracking-[0.045em] max-[560px]:text-[0.9rem]">
            {companyName}
          </strong>
          <small className="mt-1 max-w-[205px] text-[0.66rem] tracking-[0.04em] opacity-80 max-[560px]:max-w-[175px] max-[560px]:text-[0.6rem]">
            Clinic Tanaman Hortikultura Indonesia
          </small>
        </span>
      </Link>

      <div
        className={`flex items-center gap-[clamp(14px,2.2vw,30px)] text-[0.94rem] max-[1000px]:gap-[14px] max-[1000px]:text-[0.86rem] max-[760px]:absolute max-[760px]:inset-x-0 max-[760px]:top-[calc(100%-2px)] max-[760px]:flex-col max-[760px]:items-stretch max-[760px]:gap-0 max-[760px]:rounded-[20px] max-[760px]:border max-[760px]:border-white/15 max-[760px]:bg-[#073a10] max-[760px]:px-4 max-[760px]:py-2 max-[760px]:shadow-[0_18px_40px_rgb(0_0_0/24%)] max-[760px]:transition-[opacity,transform] max-[760px]:duration-[180ms] max-[760px]:ease-out ${
          menuOpen
            ? "max-[760px]:visible max-[760px]:pointer-events-auto max-[760px]:translate-y-0 max-[760px]:opacity-100"
            : "max-[760px]:invisible max-[760px]:pointer-events-none max-[760px]:-translate-y-2 max-[760px]:opacity-0"
        }`}
        id="home-navigation"
      >
        {navigation.map((item, index) => (
          <Link
            aria-current={index === 0 ? "page" : undefined}
            className={`whitespace-nowrap transition-opacity duration-[180ms] ease-out hover:opacity-100 max-[760px]:border-b max-[760px]:border-white/12 max-[760px]:px-1 max-[760px]:py-[13px] max-[760px]:text-[0.98rem] ${
              index === 0
                ? "font-semibold opacity-100 before:mr-2 before:inline-block before:size-[5px] before:rounded-full before:bg-white before:align-middle before:content-[''] max-[760px]:before:mr-2.5"
                : "opacity-84"
            }`}
            href={item.href}
            key={item.href}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </Link>
        ))}
        <Link
          className="hidden whitespace-nowrap max-[760px]:mt-2.5 max-[760px]:mb-1 max-[760px]:block max-[760px]:rounded-full max-[760px]:border-0 max-[760px]:bg-[#dff4dc] max-[760px]:px-4 max-[760px]:py-3 max-[760px]:text-center max-[760px]:font-semibold max-[760px]:text-[#06260c]"
          href="/kontak"
          onClick={() => setMenuOpen(false)}
        >
          Hubungi Kami
        </Link>
      </div>

      <Link
        className="inline-flex flex-none items-center gap-2 rounded-full bg-[#dff4dc] px-[18px] py-3 text-[0.88rem] font-semibold text-[#06260c] transition-[transform,background-color] duration-[180ms] ease-out hover:-translate-y-0.5 hover:bg-[#c9ecc5] max-[1000px]:px-[14px] max-[1000px]:py-[11px] max-[1000px]:text-[0.82rem] max-[760px]:hidden"
        href="/kontak"
      >
        Hubungi Kami <span aria-hidden="true">↗</span>
      </Link>

      <button
        aria-controls="home-navigation"
        aria-expanded={menuOpen}
        aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
        className="hidden cursor-pointer items-center justify-center rounded-full border border-white/35 bg-transparent text-white max-[760px]:inline-flex max-[760px]:size-11 max-[760px]:flex-[0_0_44px]"
        onClick={() => setMenuOpen((open) => !open)}
        type="button"
      >
        {menuOpen ? <X aria-hidden="true" size={21} /> : <Menu aria-hidden="true" size={21} />}
      </button>
    </nav>
  )
}
