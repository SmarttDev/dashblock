'use server'

import { cache } from 'react'
import { client, erc20Abi } from '@/lib/data'

export interface Contract {
  address: string
  name: string
  txCount: number
}

export const fetchTopContracts = cache(
  async ({
    limitBlocks = 5,
    topK = 5,
  }: {
    limitBlocks?: number
    topK?: number
  }): Promise<Contract[]> => {
    try {
      // Get the latest block number
      const blockNumber = await client.getBlockNumber()

      // Fetch the latest blocks
      const blocks = await Promise.all(
        Array.from({ length: limitBlocks }, (_, i) =>
          client.getBlock({ blockNumber: blockNumber - BigInt(i), includeTransactions: true })
        )
      )

      const addressCallCounts: Record<string, number> = {}
      const knownContracts = new Map<string, boolean>()

      for (const block of blocks) {
        for (const tx of block.transactions) {
          const to = typeof tx === 'string' ? null : tx.to
          if (!to) continue

          if (!knownContracts.has(to)) {
            const code = await client.getCode({ address: to })
            knownContracts.set(to, code !== '0x') // true if it's a contract
          }

          if (knownContracts.get(to)) {
            addressCallCounts[to] = (addressCallCounts[to] || 0) + 1
          }
        }
      }

      return Promise.all(
        Object.entries(addressCallCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, topK)
          .map(async ([address, txCount]) => {
            let fullTokenName = '--'
            try {
              const tokenName = (await client.readContract({
                address: address as `0x${string}`,
                abi: erc20Abi,
                functionName: 'name',
              })) as string

              const tokenSymbol = (await client.readContract({
                address: address as `0x${string}`,
                abi: erc20Abi,
                functionName: 'symbol',
              })) as string

              fullTokenName = `${tokenName} (${tokenSymbol})`
            } catch (error) {
              console.warn('Error reading contract name for :', address, error)
            }

            return { address, txCount, name: fullTokenName }
          })
      )
    } catch (error) {
      console.error('Error fetching top contracts:', error)
      throw error
    }
  }
)
