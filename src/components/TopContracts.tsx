'use client'

import React from 'react'
import Link from 'next/link'
import { useTopContracts } from '@/hooks/useTopContracts'
import { formatAddress } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DEFAULT_LAST_BLOCKS } from '@/lib/data'
import { Contract } from '@/lib/actions/fetchTopContracts'

interface TopContractsProps {
  initialData?: Contract[]
}

export default function TopContracts({ initialData }: TopContractsProps) {
  const { contracts, isLoading, error } = useTopContracts({
    limitBlocks: DEFAULT_LAST_BLOCKS,
    initialData,
  })

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Top Smart Contracts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-2">
                <div className="bg-muted h-4 w-1/3 rounded"></div>
                <div className="bg-muted h-4 w-1/3 rounded"></div>
                <div className="bg-muted h-4 w-1/3 rounded"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Top Smart Contracts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-destructive">Failed to load contract data</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Top Smart Contracts (Last {DEFAULT_LAST_BLOCKS} blocks)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {contracts.map((contract) => (
            <div
              key={contract.address}
              className="border-border bg-card flex items-center justify-between rounded-lg border p-3"
            >
              <div>
                <Link href={`/address/${contract.address}`} className="text-primary font-medium">
                  {contract.name || formatAddress(contract.address)}
                </Link>
                <div className="text-muted-foreground mt-1 text-xs">
                  {formatAddress(contract.address)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">{contract.txCount} txs</div>
                <div className="text-muted-foreground mt-1 text-xs">
                  {contract.name || 'Unknown'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
