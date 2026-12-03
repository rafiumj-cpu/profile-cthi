"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRightIcon } from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"

export type AdminNavGroupItem = {
  title: string
  url: string
  icon: React.ReactNode
  items: {
    title: string
    url: string
  }[]
}

export function NavMainGroup({
  item,
  pathname,
  isGroupActive,
}: {
  item: AdminNavGroupItem
  pathname: string
  isGroupActive: boolean
}) {
  const [manualState, setManualState] = React.useState<{
    open: boolean
    forActive: boolean
  } | null>(null)

  const isOpen =
    manualState && manualState.forActive === isGroupActive
      ? manualState.open
      : isGroupActive

  return (
    <Collapsible
      className="group/collapsible"
      onOpenChange={(nextOpen) =>
        setManualState({ open: nextOpen, forActive: isGroupActive })
      }
      open={isOpen}
      render={<SidebarMenuItem />}
    >
      <CollapsibleTrigger
        render={
          <SidebarMenuButton isActive={isGroupActive} tooltip={item.title} />
        }
      >
        {item.icon}
        <span>{item.title}</span>
        <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarMenuSub>
          {item.items.map((subItem) => {
            const isSubActive = pathname === subItem.url
            return (
              <SidebarMenuSubItem key={subItem.url}>
                <SidebarMenuSubButton
                  isActive={isSubActive}
                  render={<Link href={subItem.url} />}
                >
                  <span>{subItem.title}</span>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            )
          })}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  )
}

export function NavMain({ items }: { items: AdminNavGroupItem[] }) {
  const pathname = usePathname()

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Konten</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          const isGroupActive =
            pathname === item.url ||
            pathname.startsWith(`${item.url}/`) ||
            item.items.some(
              (sub) => pathname === sub.url || pathname.startsWith(`${sub.url}/`)
            )

          return (
            <NavMainGroup
              isGroupActive={isGroupActive}
              item={item}
              key={item.title}
              pathname={pathname}
            />
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
