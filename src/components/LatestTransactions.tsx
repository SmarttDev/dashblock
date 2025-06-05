import React from 'react'
import { formatAddress, formatEther, shortenHash } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getLatestBlockWithTransactions, ROW_SIZE } from '@/lib/data'
import { FileText } from 'lucide-react'
import { formatDistanceToNowStrict } from 'date-fns'

export async function LatestTransactions() {
  const [block] = await getLatestBlockWithTransactions(1)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
      </CardHeader>
      <CardContent>
        {block?.transactions
          .reverse()
          .slice(0, ROW_SIZE)
          .map((tx) => {
            return (
              <div
                key={tx.hash}
                className="group flex items-center justify-between border-b border-neutral-800 px-4 py-4 transition-colors hover:bg-neutral-800/50"
              >
                <div className="flex w-3/12 items-center space-x-3">
                  <div className="text-neutral-400">
                    <FileText className="group-hover:text-primary transition-colors" />
                  </div>
                  <div>
                    <a
                      href="#"
                      className="text-sm font-medium text-blue-400 transition-colors hover:text-blue-300"
                    >
                      {shortenHash(tx.hash)}
                    </a>
                    <p className="text-xs text-neutral-400">
                      {formatDistanceToNowStrict(Number(block.timestamp) * 1000, {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex w-5/12 flex-col items-start">
                  <div className="flex items-center gap-1 text-sm">
                    <span className="text-foreground">From</span>
                    <a href={`#/address/${tx.from}`} className="text-blue-400 hover:text-blue-300">
                      {formatAddress(tx.from)}
                    </a>
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    <span className="text-foreground">To</span>
                    <a href={`#/address/${tx.to}`} className="text-blue-400 hover:text-blue-300">
                      {formatAddress(tx.to!)}
                    </a>
                  </div>
                </div>

                <div className="text-right">
                  <div className="rounded-md bg-neutral-800 px-3 py-1">
                    <span className="text-sm font-medium text-yellow-400">
                      {Number(formatEther(tx.value)).toFixed(4)} Eth
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
      </CardContent>
    </Card>
  )
}
