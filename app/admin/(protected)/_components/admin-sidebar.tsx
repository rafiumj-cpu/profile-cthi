"use client"

import * as React from "react"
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
    url: "/admin/artikel",
    icon: <FileTextIcon />,
    items: [
      { title: "Semua Artikel", url: "/admin/artikel" },
      { title: "Tulis Artikel", url: "/admin/artikel/baru" },
      { title: "Kategori & Tag", url: "/admin/kategori" },
    ],
  },
  {
    title: "Produk",
    url: "/admin/produk",
    icon: <PackageIcon />,
    items: [
      { title: "Katalog Produk", url: "/admin/produk" },
      { title: "Tambah Produk", url: "/admin/produk/baru" },
    ],
  },
  {
    title: "Kegiatan",
    url: "/admin/kegiatan",
    icon: <CalendarDaysIcon />,
    items: [
      { title: "Dokumentasi", url: "/admin/kegiatan" },
      { title: "Tambah Kegiatan", url: "/admin/kegiatan/baru" },
    ],
  },
]

const companyProfileNav: AdminNavGroupItem = {
  title: "Profil Perusahaan",
  url: "/admin/profil-company",
  icon: <Building2Icon />,
  items: [
    { title: "Identitas", url: "/admin/profil-company/identitas" },
    { title: "Profil", url: "/admin/profil-company/profil" },
    { title: "Profil Founder", url: "/admin/profil-company/founder" },
    { title: "Galeri Tentang", url: "/admin/profil-company/galeri" },
    { title: "Kontak", url: "/admin/profil-company/kontak" },
    { title: "Anggota Tim", url: "/admin/profil-company/tim" },
  ],
}

export function AdminSidebar({
  staff,
  ...props
}: React.ComponentProps<typeof Sidebar> & { staff: StaffProfile }) {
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
              render={<Link href="/admin" />}
              size="lg"
              tooltip="CompCTHI Admin"
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <SproutIcon className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">CompCTHI</span>
                <span className="truncate text-xs text-muted-foreground">
                  Admin Panel
                </span>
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
                isActive={pathname === "/admin"}
                render={<Link href="/admin" />}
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
                  pathname === "/admin/pesan" ||
                  pathname.startsWith("/admin/pesan/")
                }
                render={<Link href="/admin/pesan" />}
                tooltip="Inbox Pesan"
              >
                <MailIcon />
                <span>Inbox Pesan</span>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={pathname === "/admin/harga-bawang"}
                render={<Link href="/admin/harga-bawang" />}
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
                    pathname === "/admin/pengguna" ||
                    pathname.startsWith("/admin/pengguna/")
                  }
                  render={<Link href="/admin/pengguna" />}
                  tooltip="Pengguna"
                >
                  <UsersIcon />
                  <span>Pengguna</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ) : null}

            <SidebarMenuItem>
              <SidebarMenuButton
                render={<Link href="/" />}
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
