"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

const segmentLabels: Record<string, string> = {
  artikel: "Artikel",
  produk: "Produk",
  kegiatan: "Kegiatan",
  kategori: "Kategori & Tag",
  pesan: "Inbox Pesan",
  "profil-company": "Profil Perusahaan",
  identitas: "Identitas",
  profil: "Profil",
  founder: "Profil Founder",
  kontak: "Kontak",
  tim: "Anggota Tim",
  pengguna: "Pengguna",
  "harga-bawang": "Harga Bawang Merah",
  baru: "Buat Baru",
}

export function AdminBreadcrumb() {
  const pathname = usePathname()
  const segments = pathname.split("/").filter(Boolean).slice(1) // strip "admin"

  if (!segments.length) {
    return (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem className="hidden md:block">
            <BreadcrumbLink render={<Link href="/staffcthi" />}>
              Admin
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="hidden md:block" />
          <BreadcrumbItem>
            <BreadcrumbPage>Dashboard</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    )
  }

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem className="hidden md:block">
          <BreadcrumbLink render={<Link href="/staffcthi" />}>Admin</BreadcrumbLink>
        </BreadcrumbItem>
        {segments.map((segment, index) => {
          const href = `/staffcthi/${segments.slice(0, index + 1).join("/")}`
          const isLast = index === segments.length - 1
          const label =
            segmentLabels[segment] ??
            (segment.length >= 32 ? "Detail" : segment)

          return (
            <React.Fragment key={href}>
              <BreadcrumbSeparator
                className={index === 0 ? "hidden md:block" : undefined}
              />
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink render={<Link href={href} />}>
                    {label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
