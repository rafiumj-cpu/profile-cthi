"use client"

import Image from "next/image"
import { motion } from "framer-motion"

import { useThemeMode } from "@/components/theme-provider"

const CELESTIAL_SPRING = {
  type: "spring",
  stiffness: 170,
  damping: 20,
} as const

const MOTION_EASE = [0.22, 1, 0.36, 1] as const

const stars = [
  { top: "11%", left: "62%", sizeClass: "size-1.5", delay: 0.08, opacity: 1 },
  { top: "25%", right: "24%", sizeClass: "size-1", delay: 0.14, opacity: 0.9 },
  { top: "34%", right: "9%", sizeClass: "size-1.5", delay: 0.2, opacity: 0.8 },
] as const

export function HeroCelestialScene({ logoUrl }: { logoUrl: string | null }) {
  const { resolvedTheme } = useThemeMode()
  const isDark = resolvedTheme === "dark"

  return (
    <motion.div
      animate={{ opacity: 1, scale: 1 }}
      aria-label="Ilustrasi pertanian dan tanaman CTHI"
      className="relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-hero-sky-top to-hero-sky-bottom p-3.5 sm:min-h-[260px] sm:rounded-3xl sm:p-4 lg:min-h-[300px]"
      initial={{ opacity: 0, scale: 0.97 }}
      role="img"
      transition={{ duration: 0.5, delay: 0.1, ease: MOTION_EASE }}
    >
      {/* Crossfade night sky layer when dark theme activates */}
      <motion.div
        animate={{ opacity: isDark ? 1 : 0 }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-hero-sky-night-top to-hero-sky-night-bottom"
        initial={false}
        transition={{ duration: 0.65, ease: MOTION_EASE }}
      />

      {/* Subtle stars for night theme */}
      {stars.map((star, index) => (
        <motion.span
          animate={{
            opacity: isDark ? star.opacity : 0,
            scale: isDark ? 1 : 0.4,
          }}
          aria-hidden="true"
          className={`pointer-events-none absolute rounded-full bg-celestial-star ${star.sizeClass}`}
          initial={false}
          key={index}
          style={{
            top: star.top,
            left: "left" in star ? star.left : undefined,
            right: "right" in star ? star.right : undefined,
          }}
          transition={{
            duration: 0.45,
            delay: isDark ? star.delay : 0,
            ease: MOTION_EASE,
          }}
        />
      ))}

      {/* Celestial Sun <-> Moon transition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[9%] right-[7%] z-[1] grid size-14 place-items-center sm:size-16"
      >
        <motion.span
          animate={
            isDark
              ? { x: 12, y: 28, scale: 0.45, rotate: 45, opacity: 0 }
              : { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }
          }
          className="absolute inset-1.5 rounded-full bg-celestial-sun shadow-sun-glow"
          initial={false}
          transition={CELESTIAL_SPRING}
        />
        <motion.span
          animate={
            isDark
              ? { x: 12, y: 28, scale: 0.45, rotate: 90, opacity: 0 }
              : { x: 0, y: 0, scale: [1, 1.06, 1], rotate: 0, opacity: 1 }
          }
          className="absolute inset-0 rounded-full border border-dashed border-celestial-sun-glow"
          initial={false}
          transition={
            isDark
              ? CELESTIAL_SPRING
              : {
                  ...CELESTIAL_SPRING,
                  scale: {
                    repeat: Number.POSITIVE_INFINITY,
                    repeatType: "mirror",
                    duration: 3.5,
                    ease: "easeInOut",
                  },
                }
          }
        />

        <motion.svg
          animate={
            isDark
              ? { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }
              : { x: -12, y: 28, scale: 0.45, rotate: -45, opacity: 0 }
          }
          className="drop-shadow-moon-glow size-10 text-celestial-moon sm:size-11"
          fill="currentColor"
          initial={false}
          transition={CELESTIAL_SPRING}
          viewBox="0 0 24 24"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
        </motion.svg>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[-14%] bottom-[8%] h-[44%] -rotate-6 rounded-[50%_50%_0_0] bg-hero-hill-back opacity-70 transition-colors duration-700 ease-in-out motion-reduce:transition-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[-14%] bottom-0 h-[34%] rotate-3 rounded-[50%_50%_0_0] bg-hero-hill-front transition-colors duration-700 ease-in-out motion-reduce:transition-none"
      />
      <div
        aria-hidden="true"
        className="hero-furrow-pattern pointer-events-none absolute right-[-8%] bottom-[-16%] left-[3%] z-[1] h-[40%] -rotate-6 opacity-80"
      />

      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className="relative z-[3] max-w-[72%] self-start rounded-xl bg-surface/95 px-3 py-2 text-text shadow-surface backdrop-blur-xs transition-colors duration-500 sm:max-w-[240px] sm:rounded-2xl sm:px-3.5 sm:py-2"
        initial={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.45, delay: 0.2, ease: MOTION_EASE }}
      >
        <span className="block text-[11px] font-medium text-text-muted sm:text-xs">
          Pertanian Ramah Lingkungan
        </span>
        <strong className="mt-0.5 block text-sm leading-snug font-bold sm:text-base">
          Tanah &amp; Tanaman Sehat
        </strong>
      </motion.div>

      <motion.div
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-[2] my-2 grid size-24 place-items-center self-center overflow-hidden rounded-full border-4 border-brand-badge-bg bg-brand-badge-bg text-xl font-bold tracking-tight text-brand-badge-foreground shadow-elevated sm:size-28 sm:border-[5px] lg:size-36"
        initial={{ opacity: 0, scale: 0.88 }}
        transition={{
          type: "spring",
          stiffness: 200,
          damping: 22,
          delay: 0.16,
        }}
        whileHover={{ scale: 1.04 }}
      >
        {logoUrl ? (
          <Image
            alt=""
            className="rounded-full object-cover"
            fill
            priority
            sizes="(max-width: 640px) 96px, (max-width: 1024px) 112px, 144px"
            src={logoUrl}
          />
        ) : (
          <span>CTHI</span>
        )}
      </motion.div>
    </motion.div>
  )
}
