'use client'

import React from 'react'
import Link from 'next/link'
import { useTopWallets } from '@/hooks/useTopWallets'
import { formatAddress, formatEther } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { DEFAULT_LAST_BLOCKS } from '@/lib/data'
import { Wallet } from '@/lib/actions/fetchTopWallets'

interface TopWalletsProps {
  initialData?: Wallet[]
}

export default function TopWallets({ initialData }: TopWalletsProps) {
  const { wallets, isLoading, error } = useTopWallets({
    limitBlocks: DEFAULT_LAST_BLOCKS,
    initialData,
  })

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Top Wallets</CardTitle>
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
      <Card>
        <CardHeader>
          <CardTitle>Top Wallets</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-destructive">Failed to load wallet data</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Wallets</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {wallets.map((wallet) => (
            <div
              key={wallet.address}
              className="border-border bg-muted/40 flex items-center justify-between rounded-lg border p-3"
            >
              <div>
                <Link
                  href={`/address/${wallet.address}`}
                  className="text-primary font-medium hover:underline"
                >
                  {formatAddress(wallet.address)}
                </Link>
                <div className="text-muted-foreground mt-1 text-xs">
                  {wallet.txCount} transactions
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">
                  {Number(formatEther(wallet.balance)).toFixed(4)} ETH
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
