'use client'

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { useTransactionGrowth } from '@/hooks/useTransactionGrowth'

const chartConfig = {
  txCount: {
    label: 'Transactions',
    color: 'var(--chart-2)',
  },
} satisfies ChartConfig

export function TransactionGrowth({ days = 7 }: { days?: number }) {
  const { data, isLoading, error } = useTransactionGrowth({ days })

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>Showing total transactions for the last {days} days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">
            <div className="bg-muted h-64 rounded"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-destructive">Failed to load transaction history data</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Transaction History</CardTitle>
        <CardDescription>Showing total transactions for the last {days} days</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <AreaChart accessibilityLayer data={data}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => {
                const date = new Date(value)
                return `${date.getDate()} ${date.toLocaleString('en-US', { month: 'short' })}`
              }}
            />
            <YAxis tickLine={false} axisLine={false} tickMargin={8} tickCount={5} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
            <Area
              dataKey="txCount"
              type="natural"
              fill="var(--color-txCount)"
              fillOpacity={0.4}
              stroke="var(--color-txCount)"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
