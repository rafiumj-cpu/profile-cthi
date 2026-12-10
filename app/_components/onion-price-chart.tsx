"use client"

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

export type OnionChartPoint = {
  date: string
  shortDate: string
  fullDate: string
  avgPrice: number
  rangeLabel: string
}

const chartConfig = {
  avgPrice: {
    label: "Rata-rata",
    color: "var(--primary)",
  },
} satisfies ChartConfig

function formatPrice(value: number) {
  return `Rp ${new Intl.NumberFormat("id-ID").format(value)}`
}

export function OnionPriceChart({
  itemId,
  data,
  prefersReducedMotion,
}: {
  itemId: string
  data: OnionChartPoint[]
  prefersReducedMotion: boolean
}) {
  return (
    <ChartContainer
      className="aspect-auto h-[155px] w-full sm:h-[175px]"
      config={chartConfig}
    >
      <LineChart
        accessibilityLayer
        data={data}
        key={itemId}
        margin={{
          top: 10,
          left: 12,
          right: 12,
          bottom: 0,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis
          axisLine={false}
          dataKey="shortDate"
          interval="preserveStartEnd"
          minTickGap={8}
          tickLine={false}
          tickMargin={8}
        />
        <YAxis domain={["dataMin - 1000", "dataMax + 1000"]} hide />
        <ChartTooltip
          content={
            <ChartTooltipContent
              formatter={(value, _name, item) => {
                const point = item?.payload as OnionChartPoint | undefined
                return (
                  <div className="flex flex-col gap-0.5">
                    <span className="font-mono font-semibold text-text tabular-nums">
                      {formatPrice(Number(value))}/kg
                    </span>
                    {point?.rangeLabel ? (
                      <span className="text-[11px] text-text-muted tabular-nums">
                        Rentang: {point.rangeLabel}
                      </span>
                    ) : null}
                  </div>
                )
              }}
              labelFormatter={(_label, payload) => {
                const point = payload?.[0]?.payload as
                  | OnionChartPoint
                  | undefined
                return point?.fullDate ?? ""
              }}
            />
          }
          cursor={false}
        />
        <Line
          activeDot={{ r: 5 }}
          animationDuration={650}
          animationEasing="ease-out"
          dataKey="avgPrice"
          dot={{
            r: 3,
            fill: "var(--color-avgPrice)",
            strokeWidth: 0,
          }}
          isAnimationActive={!prefersReducedMotion}
          stroke="var(--color-avgPrice)"
          strokeWidth={2.5}
          type="natural"
        />
      </LineChart>
    </ChartContainer>
  )
}
