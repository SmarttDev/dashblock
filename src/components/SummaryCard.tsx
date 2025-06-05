'use client'

import { cn } from '@/lib/utils'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

interface SummaryCardProps {
  title: string
  value: string
  variation?: string
  subValue?: string
  icon?: React.ReactNode
  tooltip?: string
}

export function SummaryCard({
  title,
  value,
  variation,
  subValue,
  icon,
  tooltip,
}: SummaryCardProps) {
  return (
    <div className="bg-muted flex flex-col gap-2 rounded-lg p-4 shadow">
      <div className="text-muted-foreground flex items-center gap-2 text-sm">
        {icon}
        <span>{title}</span>
      </div>
      <div className="flex items-center gap-2">
        {tooltip ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-2xl font-bold">{value}</div>
            </TooltipTrigger>
            <TooltipContent>
              <p>{tooltip}</p>
            </TooltipContent>
          </Tooltip>
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
        {variation && (
          <div
            className={cn('text-sm', variation.includes('-') ? 'text-red-500' : 'text-green-500')}
          >
            ({variation})
          </div>
        )}
      </div>
      {subValue && <div className="text-xs text-green-400">{subValue}</div>}
    </div>
  )
}
