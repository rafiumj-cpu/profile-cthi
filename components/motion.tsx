"use client"

import { motion, type Variants } from "framer-motion"

const MOTION_EASE = [0.22, 1, 0.36, 1] as const

const fadeItemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: MOTION_EASE },
  },
}

export function MotionFadeIn({
  children,
  className,
  delay = 0,
  duration = 0.45,
  y = 16,
  immediate = false,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
  duration?: number
  y?: number
  immediate?: boolean
}) {
  if (immediate) {
    return (
      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className={className}
        initial={{ opacity: 0, y }}
        transition={{ duration, delay, ease: MOTION_EASE }}
      >
        {children}
      </motion.div>
    )
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      transition={{ duration, delay, ease: MOTION_EASE }}
      viewport={{ once: true, amount: "some" }}
      whileInView={{ opacity: 1, y: 0 }}
    >
      {children}
    </motion.div>
  )
}

export function MotionStagger({
  children,
  className,
  delay = 0,
  stagger = 0.07,
  immediate = false,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
  stagger?: number
  immediate?: boolean
}) {
  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
  }

  if (immediate) {
    return (
      <motion.div
        animate="visible"
        className={className}
        initial="hidden"
        variants={containerVariants}
      >
        {children}
      </motion.div>
    )
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      variants={containerVariants}
      viewport={{ once: true, amount: "some" }}
      whileInView="visible"
    >
      {children}
    </motion.div>
  )
}

export function MotionStaggerItem({
  children,
  className,
  hoverLift = false,
}: {
  children: React.ReactNode
  className?: string
  hoverLift?: boolean
}) {
  return (
    <motion.div
      className={className}
      variants={fadeItemVariants}
      whileHover={
        hoverLift
          ? { y: -4, transition: { duration: 0.2, ease: MOTION_EASE } }
          : undefined
      }
    >
      {children}
    </motion.div>
  )
}
