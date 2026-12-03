"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Building2Icon,
  CalendarDaysIcon,
  ExternalLinkIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  MailIcon,
  PackageIcon,
  SproutIcon,
  TrendingUpIcon,
  UsersIcon,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import type { StaffProfile } from "@/lib/auth"

import { NavMain, NavMainGroup, type AdminNavGroupItem } from "./nav-main"
import { NavUser } from "./nav-user"

const contentNav: AdminNavGroupItem[] = [
  {
    title: "Artikel",
    url: "/staffcthi/artikel",
    icon: <FileTextIcon />,
    items: [
      { title: "Semua Artikel", url: "/staffcthi/artikel" },
      { title: "Tulis Artikel", url: "/staffcthi/artikel/baru" },
      { title: "Kategori & Tag", url: "/staffcthi/kategori" },
    ],
  },
  {
    title: "Produk",
    url: "/staffcthi/produk",
    icon: <PackageIcon />,
    items: [
      { title: "Katalog Produk", url: "/staffcthi/produk" },
      { title: "Tambah Produk", url: "/staffcthi/produk/baru" },
    ],
  },
  {
    title: "Kegiatan",
    url: "/staffcthi/kegiatan",
    icon: <CalendarDaysIcon />,
    items: [
      { title: "Dokumentasi", url: "/staffcthi/kegiatan" },
      { title: "Tambah Kegiatan", url: "/staffcthi/kegiatan/baru" },
    ],
  },
]

const companyProfileNav: AdminNavGroupItem = {
  title: "Profil Perusahaan",
  url: "/staffcthi/profil-company",
  icon: <Building2Icon />,
  items: [
    { title: "Identitas", url: "/staffcthi/profil-company/identitas" },
    { title: "Profil", url: "/staffcthi/profil-company/profil" },
    { title: "Profil Founder", url: "/staffcthi/profil-company/founder" },
    { title: "Galeri Tentang", url: "/staffcthi/profil-company/galeri" },
    { title: "Kontak", url: "/staffcthi/profil-company/kontak" },
    { title: "Anggota Tim", url: "/staffcthi/profil-company/tim" },
  ],
}

export function AdminSidebar({
  staff,
  logoUrl,
  companyName = "CompCTHI",
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  staff: StaffProfile
  logoUrl?: string | null
  companyName?: string
}) {
  const pathname = usePathname()

  const isCompanyProfileActive =
    pathname === companyProfileNav.url ||
    pathname.startsWith(`${companyProfileNav.url}/`)

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/staffcthi" />}
              size="lg"
              tooltip="CompCTHI Admin"
            >
              <div className="relative flex aspect-square size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-badge-bg text-brand-badge-foreground">
                {logoUrl ? (
                  <Image
                    alt={companyName}
                    className="object-cover"
                    fill
                    sizes="32px"
                    src={logoUrl}
                  />
                ) : (
                  <SproutIcon className="size-4" />
                )}
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">Admin Panel</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Utama</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={pathname === "/staffcthi"}
                render={<Link href="/staffcthi" />}
                tooltip="Dashboard"
              >
                <LayoutDashboardIcon />
                <span>Dashboard</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <NavMain items={contentNav} />

        <SidebarGroup>
          <SidebarGroupLabel>Pengelolaan</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={
                  pathname === "/staffcthi/pesan" ||
                  pathname.startsWith("/staffcthi/pesan/")
                }
                render={<Link href="/staffcthi/pesan" />}
                tooltip="Inbox Pesan"
              >
                <MailIcon />
                <span>Inbox Pesan</span>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={pathname === "/staffcthi/harga-bawang"}
                render={<Link href="/staffcthi/harga-bawang" />}
                tooltip="Harga Bawang Merah"
              >
                <TrendingUpIcon />
                <span>Harga Bawang Merah</span>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <NavMainGroup
              isGroupActive={isCompanyProfileActive}
              item={companyProfileNav}
              pathname={pathname}
            />

            {staff.role === "super_admin" ? (
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={
                    pathname === "/staffcthi/pengguna" ||
                    pathname.startsWith("/staffcthi/pengguna/")
                  }
                  render={<Link href="/staffcthi/pengguna" />}
                  tooltip="Pengguna"
                >
                  <UsersIcon />
                  <span>Pengguna</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ) : null}

            <SidebarMenuItem>
              <SidebarMenuButton
                render={
                  <Link href="/" rel="noopener noreferrer" target="_blank" />
                }
                tooltip="Lihat Website"
              >
                <ExternalLinkIcon />
                <span>Lihat Website</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <NavUser staff={staff} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
