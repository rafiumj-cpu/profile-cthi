"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { MessageCircle } from "lucide-react"

export function FloatingContactButton() {
  const pathname = usePathname()
  if (pathname === "/kontak" || pathname.startsWith("/kontak/")) return null

  return (
    <motion.div
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="fixed right-[max(1rem,env(safe-area-inset-right,0px))] bottom-[max(1rem,env(safe-area-inset-bottom,0px))] z-40 sm:right-6 sm:bottom-6"
      initial={{ opacity: 0, y: 16, scale: 0.92 }}
      transition={{
        delay: 0.35,
        type: "spring",
        stiffness: 260,
        damping: 22,
      }}
      whileHover={{ y: -2, scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
    >
      <Link
        aria-label="Hubungi Kami"
        className="inline-flex items-center gap-2 rounded-full border border-primary-hover/20 bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-floating transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-4.5 sm:text-sm"
        href="/kontak"
      >
        <MessageCircle aria-hidden="true" size={16} />
        <span>Hubungi Kami</span>
      </Link>
    </motion.div>
  )
}
