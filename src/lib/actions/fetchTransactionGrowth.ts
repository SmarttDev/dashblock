'use server'

import { cache } from 'react'
import { client, ETHERSCAN_API_URL, ETHERSCAN_API_KEY } from '@/lib/data'

type DailyTxData = { date: string; txCount: number }

export const fetchTransactionGrowth = cache(async (days = 7): Promise<DailyTxData[]> => {
  const results: DailyTxData[] = []

  // Memoization of transaction count per block
  const txCountCache = new Map<number, number>()

  const getBlockNumberByTimestamp = async (timestamp: number, closest: 'before' | 'after') => {
    try {
      const url = new URL(ETHERSCAN_API_URL)
      url.searchParams.set('chainid', '1')
      url.searchParams.set('module', 'block')
      url.searchParams.set('action', 'getblocknobytime')
      url.searchParams.set('timestamp', timestamp.toString())
      url.searchParams.set('closest', closest)
      url.searchParams.set('apikey', ETHERSCAN_API_KEY)
      const res = await fetch(url.toString())

      const data = await res.json()
      if (data.status !== '1') {
        throw new Error(data.result || 'Failed to get block number')
      }
      const blockNumber = parseInt(data.result)
      return blockNumber
    } catch (error) {
      console.error('Error getting block number:', error)
      throw error
    }
  }

  const getTxCount = async (blockNumber: number): Promise<number> => {
    try {
      if (txCountCache.has(blockNumber)) return txCountCache.get(blockNumber)!

      const count = await client.getBlockTransactionCount({ blockNumber: BigInt(blockNumber) })
      txCountCache.set(blockNumber, count)
      return count
    } catch (error) {
      console.error(`Error getting tx count for block ${blockNumber}:`, error)
      return 0 // Return 0 for failed blocks to prevent breaking the chain
    }
  }

  for (let i = days; i > 0; i--) {
    try {
      // Set the start of the day (00:00:00)
      const date = new Date()
      date.setDate(date.getDate() - i)

      const startOfDay = new Date(date)
      startOfDay.setHours(0, 0, 0, 0)

      // Set the end of the day (23:59:59)
      const endOfDay = new Date(date)
      endOfDay.setHours(23, 59, 59, 999)

      // Convert to Unix timestamps
      const dayStart = Math.floor(startOfDay.getTime() / 1000)
      const dayEnd = Math.floor(endOfDay.getTime() / 1000)

      const [startBlock, endBlock] = await Promise.all([
        getBlockNumberByTimestamp(dayStart, 'after'),
        getBlockNumberByTimestamp(dayEnd, 'before'),
      ])

      // Safety check to prevent extremely large block ranges
      const blockRange = endBlock - startBlock + 1
      if (blockRange > 1000) {
        console.warn(`Block range too large (${blockRange}), sampling blocks instead`)

        // Sample blocks instead of processing all of them
        const sampleSize = 100
        const sampleInterval = Math.floor(blockRange / sampleSize)

        const blockNumbers = []
        for (let b = startBlock; b <= endBlock; b += sampleInterval) {
          blockNumbers.push(b)
        }

        // Ensure we include the end block
        if (blockNumbers[blockNumbers.length - 1] !== endBlock) {
          blockNumbers.push(endBlock)
        }

        // Calculate average tx count and extrapolate
        const chunkSize = 10
        const txCounts: number[] = []

        for (let j = 0; j < blockNumbers.length; j += chunkSize) {
          const chunk = blockNumbers.slice(j, j + chunkSize)
          const chunkResults = await Promise.allSettled(chunk.map(getTxCount))

          chunkResults.forEach((res) => {
            if (res.status === 'fulfilled') {
              txCounts.push(res.value)
            }
          })

          // Add a small delay to prevent rate limiting
          if (j + chunkSize < blockNumbers.length) {
            await new Promise((resolve) => setTimeout(resolve, 100))
          }
        }

        const avgTxCount = txCounts.reduce((a, b) => a + b, 0) / txCounts.length
        const estimatedTotalTx = Math.round(avgTxCount * blockRange)

        results.push({
          date: new Date(dayEnd * 1000).toISOString().split('T')[0]!,
          txCount: estimatedTotalTx,
        })
      } else {
        // Process all blocks if the range is reasonable
        const blockNumbers = []
        for (let b = startBlock; b <= endBlock; b++) blockNumbers.push(b)

        // Chunk & parallel fetch with limit
        const chunkSize = 10
        const txCounts: number[] = []

        for (let j = 0; j < blockNumbers.length; j += chunkSize) {
          const chunk = blockNumbers.slice(j, j + chunkSize)
          const chunkResults = await Promise.allSettled(chunk.map(getTxCount))

          chunkResults.forEach((res) => {
            if (res.status === 'fulfilled') {
              txCounts.push(res.value)
            }
          })

          // Add a small delay to prevent rate limiting
          if (j + chunkSize < blockNumbers.length) {
            await new Promise((resolve) => setTimeout(resolve, 100))
          }
        }

        results.push({
          date: new Date(dayEnd * 1000).toISOString().split('T')[0]!,
          txCount: txCounts.reduce((a, b) => a + b, 0),
        })
      }
    } catch (error) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      console.error(`Error processing day ${date.toISOString().split('T')[0]}:`, error)
      // Add a placeholder for failed days
      results.push({
        date: date.toISOString().split('T')[0]!,
        txCount: 0,
      })
    }
  }

  // Results are already in chronological order
  return results
})
