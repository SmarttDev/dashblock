import React from 'react'
import { formatDistanceToNowStrict } from 'date-fns'
import { formatAddress, formatEther } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getLatestBlockWithTransactions, getEnsNameFromAddress } from '@/lib/data'
import { Package } from 'lucide-react'

export async function LatestBlocks() {
  const blocks = await getLatestBlockWithTransactions()
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Blocks</CardTitle>
      </CardHeader>
      <CardContent>
        {blocks.map(async (block) => {
          const ensName = await getEnsNameFromAddress(block.miner)

          let totalReward = 0n
          for (const tx of block.transactions) {
            const maxPriorityFee = tx.maxPriorityFeePerGas ?? tx.gasPrice ?? 0n
            const tip = maxPriorityFee * tx.gas
            totalReward += tip
          }

          return (
            <div
              key={block.number.toString()}
              className="group flex items-center justify-between border-b border-neutral-800 px-4 py-4 transition-colors hover:bg-neutral-800/50"
            >
              <div className="flex w-3/12 items-center space-x-3">
                <div className="text-neutral-400">
                  <Package className="group-hover:text-primary transition-colors" />
                </div>
                <div>
                  <a
                    href="#"
                    className="text-sm font-medium text-blue-400 transition-colors hover:text-blue-300"
                  >
                    {block.number}
                  </a>
                  <p className="text-xs text-neutral-400">
                    {formatDistanceToNowStrict(Number(block.timestamp) * 1000, { addSuffix: true })}
                  </p>
                </div>
              </div>

              <div className="flex w-5/12 flex-col items-start">
                <div className="text-sm">
                  <span className="text-neutral-400">Miner</span>{' '}
                  <a
                    href={`#/address/${block.miner}`}
                    className="text-blue-400 hover:text-blue-300"
                  >
                    {ensName || formatAddress(block.miner)}
                  </a>
                </div>
                <div className="flex items-center gap-1 text-sm text-neutral-400">
                  <span>{block.transactions.length} txns</span>
                  <span>/</span>
                  <span>{(Number(block.size) / 1024).toFixed(2)} KB</span>
                </div>
              </div>

              <div className="text-right">
                <div className="rounded-md bg-neutral-800 px-3 py-1">
                  <span className="text-sm font-medium text-yellow-400">
                    {Number(formatEther(totalReward)).toFixed(2)} Eth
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
