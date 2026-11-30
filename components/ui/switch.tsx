"use client"

import { Switch as BaseSwitch } from "@base-ui/react/switch"
import type { SwitchRootProps } from "@base-ui/react/switch"
import { cn } from "cn"

type SwitchProps = Omit<SwitchRootProps, "children" | "className"> & {
  className?: string
}

function Switch({ className, ...props }: SwitchProps) {
  return (
    <BaseSwitch.Root
      className={cn(
        "group/switch inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-transparent bg-input px-0.5 transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-checked:bg-primary",
        className
      )}
      data-slot="switch"
      {...props}
    >
      <BaseSwitch.Thumb className="pointer-events-none block size-5 rounded-full bg-background shadow-sm ring-0 transition-transform group-data-checked/switch:translate-x-5" />
    </BaseSwitch.Root>
  )
}

export { Switch }
