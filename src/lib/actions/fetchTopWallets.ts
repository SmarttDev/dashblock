'use server'

import { cache } from 'react'
import { client, delay, RPC_CALL_DELAY } from '@/lib/data'

export interface Wallet {
  address: string
  balance: bigint
  txCount: number
}

export const fetchTopWallets = cache(
  async ({
    limitBlocks = 5,
    topWallets = 5,
  }: {
    limitBlocks?: number
    topWallets?: number
  }): Promise<Wallet[]> => {
    try {
      const latestBlock = await client.getBlockNumber()
      const blockRange = Array.from({ length: limitBlocks }).map((_, i) => latestBlock - BigInt(i))

      const addressMap = new Map<string, { txCount: number }>()

      // Process blocks with delay between each block fetch
      for (let i = 0; i < blockRange.length; i++) {
        const blockNumber = blockRange[i]
        const block = await client.getBlock({ blockNumber, includeTransactions: true })

        for (const tx of block.transactions) {
          const from = tx.from.toLowerCase()
          const to = tx.to?.toLowerCase()

          if (from) {
            addressMap.set(from, {
              txCount: (addressMap.get(from)?.txCount || 0) + 1,
            })
          }

          if (to) {
            addressMap.set(to, {
              txCount: (addressMap.get(to)?.txCount || 0) + 1,
            })
          }
        }

        // Add delay between block fetches (except after the last block)
        // if (i < blockRange.length - 1) {
        //   await delay(RPC_CALL_DELAY)
        // }
      }

      const entries = Array.from(addressMap.entries())
      const balances: Wallet[] = []

      // Process each entry to get balances
      for (const [address, { txCount }] of entries) {
        // Process balance requests in batches with delay between batches
        try {
          const balance = await client.getBalance({
            address: address as `0x${string}`,
            blockNumber: latestBlock,
          })

          balances.push({ address, balance, txCount })
        } catch (e) {
          console.error(`Error on ${address}:`, e)
          balances.push({ address, balance: 0n, txCount })
        }

        // Add delay between requests
        // if (balances.length < entries.length) {
        //   await delay(RPC_CALL_DELAY)
        // }
      }

      const wallets = balances
        .sort((a, b) => Number(b.balance) - Number(a.balance))
        .slice(0, topWallets)

      return wallets
    } catch (error) {
      console.error('Error fetching top wallets:', error)
      throw error
    }
  }
)
