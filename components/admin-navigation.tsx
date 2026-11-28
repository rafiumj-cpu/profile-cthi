"use client"

import Link from "next/link"
import { Menu, X } from "lucide-react"
import { useState } from "react"

const navigation = [
  { label: "Dashboard", href: "/admin" },
  { label: "Artikel", href: "/admin/artikel" },
  { label: "Produk", href: "/admin/produk" },
  { label: "Kategori & Tag", href: "/admin/kategori" },
  { label: "Kegiatan", href: "/admin/kegiatan" },
  { label: "Pesan", href: "/admin/pesan" },
  { label: "Profil Perusahaan", href: "/admin/profil-company" },
]

export function AdminNavigation({
  isSuperAdmin,
}: {
  isSuperAdmin: boolean
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const links = isSuperAdmin
    ? [...navigation, { label: "Pengguna", href: "/admin/pengguna" }]
    : navigation

  return (
    <div className="relative border-t border-white/16 max-[760px]:flex max-[760px]:min-h-[54px] max-[760px]:items-center max-[760px]:justify-end">
      <button
        aria-controls="admin-navigation-links"
        aria-expanded={menuOpen}
        aria-label={menuOpen ? "Tutup menu admin" : "Buka menu admin"}
        className="hidden cursor-pointer items-center justify-center gap-2 rounded-full border border-white/26 bg-white/8 px-3.5 py-2.5 text-[0.88rem] text-white max-[760px]:inline-flex"
        onClick={() => setMenuOpen((open) => !open)}
        type="button"
      >
        {menuOpen ? (
          <X aria-hidden="true" size={20} />
        ) : (
          <Menu aria-hidden="true" size={20} />
        )}
        Menu
      </button>
      <nav
        aria-label="Navigasi admin"
        className={`flex min-h-[52px] items-center gap-[5px] max-[960px]:flex-wrap max-[960px]:py-[7px] max-[760px]:absolute max-[760px]:inset-x-0 max-[760px]:top-[calc(100%+1px)] max-[760px]:z-25 max-[760px]:flex-col max-[760px]:items-stretch max-[760px]:gap-[3px] max-[760px]:rounded-[18px] max-[760px]:border max-[760px]:border-white/14 max-[760px]:bg-[#073a10] max-[760px]:p-2 max-[760px]:shadow-[0_18px_40px_rgb(0_0_0/24%)] max-[760px]:transition-[opacity,transform] max-[760px]:duration-[160ms] max-[760px]:ease-out ${
          menuOpen
            ? "max-[760px]:visible max-[760px]:pointer-events-auto max-[760px]:translate-y-0 max-[760px]:opacity-100"
            : "max-[760px]:invisible max-[760px]:pointer-events-none max-[760px]:-translate-y-1.5 max-[760px]:opacity-0"
        }`}
        id="admin-navigation-links"
      >
        {links.map((item) => (
          <Link
            className="rounded-full px-3 py-[9px] text-[0.84rem] text-white/80 transition-[color,background-color] duration-[160ms] ease-out hover:bg-white/12 hover:text-white aria-[current=page]:bg-white/12 aria-[current=page]:text-white max-[960px]:px-2.5 max-[960px]:text-[0.8rem] max-[760px]:rounded-[10px] max-[760px]:px-3.5 max-[760px]:py-3 max-[760px]:text-[0.94rem]"
            href={item.href}
            key={item.href}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  )
}
