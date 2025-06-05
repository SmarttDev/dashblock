import { cache } from 'react'
import { Block, createPublicClient, http } from 'viem'
import { mainnet } from 'viem/chains'

export const ETHERSCAN_API_URL = 'https://api.etherscan.io/v2/api'
export const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY!
export const ALCHEMY_ETH_NODE_URL = 'https://eth-mainnet.g.alchemy.com/v2/'
export const ALCHEMY_API_DOMAIN = 'https://api.g.alchemy.com/'
export const alchemyApiKey = process.env.ALCHEMY_API_KEY || ''
export const ROW_SIZE = 6
export const DEFAULT_LAST_BLOCKS = 5

export const erc20Abi = [
  {
    name: 'name',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'string' }],
  },
  {
    name: 'symbol',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'string' }],
  },
  {
    name: 'decimals',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'uint8' }],
  },
]

export const client = createPublicClient({
  chain: mainnet,
  transport: http(ALCHEMY_ETH_NODE_URL + alchemyApiKey),
})

// Helper function to create a delay
export const RPC_CALL_DELAY = 120
export const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const getTokenPricesBySymbol = cache(async (symbols: string[]) => {
  // Create URL with repeated query parameters (symbols=ETH&symbols=BTC)
  const url = new URL(`${ALCHEMY_API_DOMAIN}prices/v1/${alchemyApiKey}/tokens/by-symbol`)

  // Add each symbol as a separate query parameter
  symbols.forEach((symbol) => {
    url.searchParams.append('symbols', symbol)
  })

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {},
  })

  return await response.json()
})

export const getHistoricalTokenPrices = cache(
  async ({
    symbol,
    startTime,
    endTime,
    interval = '1d',
    withMarketData = false,
  }: {
    symbol: string
    startTime: string
    endTime: string
    interval?: '5m' | '1h' | '1d'
    withMarketData?: boolean
  }) => {
    const response = await fetch(
      `${ALCHEMY_API_DOMAIN}prices/v1/${alchemyApiKey}/tokens/historical`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          symbol,
          startTime,
          endTime,
          interval,
          withMarketData,
        }),
      }
    )

    return await response.json()
  }
)

export const getGasPrice = cache(async () => {
  const response = await fetch(`${ALCHEMY_ETH_NODE_URL}${alchemyApiKey}`, {
    method: 'POST',
    headers: {},
    body: JSON.stringify({
      jsonrpc: '2.0',
      method: 'eth_gasPrice',
      params: [],
      id: 1,
    }),
  })
  return await response.json()
})

// Get the latest block with transaction count
export const getLatestBlockWithTransactions = cache(async (limit = ROW_SIZE) => {
  const latestBlockNumber = await client.getBlockNumber()

  const blockPromises = Array.from({ length: limit }, (_, i) =>
    client.getBlock({
      blockNumber: latestBlockNumber - BigInt(i),
      includeTransactions: true,
    })
  )

  const blocks = await Promise.all(blockPromises)

  return blocks
})

export const getEnsNameFromAddress = cache(async (address: string) => {
  try {
    const ensName = await client.getEnsName({ address: address as `0x${string}` })
    return ensName
  } catch (error) {
    console.error('Error resolving ENS name with viem:', error)
    return null
  }
})

// Calculate transactions per second based on blocks from the last 24 hours
export const getTransactionsPerSecond = cache(async () => {
  try {
    // Get the latest block
    const latestBlockNumber = await client.getBlockNumber()
    const latestBlock = await client.getBlock({ blockNumber: latestBlockNumber })
    const currentTimestamp = Number(latestBlock.timestamp)

    // Calculate timestamp for 24 hours ago (in seconds)
    const oneDayAgoTimestamp = currentTimestamp - 24 * 60 * 60

    // We'll use sampling to estimate the average transactions per block
    // and the average block time without fetching all blocks
    const sampleSize = 20 // Number of sample blocks to fetch
    const estimatedBlocksPerDay = 7200 // ~12 second block time = ~7200 blocks per day
    const sampleInterval = Math.floor(estimatedBlocksPerDay / sampleSize)

    // Create an array of block numbers to sample, distributed throughout the day
    const sampleBlockNumbers: bigint[] = []
    for (let i = 0; i < sampleSize; i++) {
      // Calculate a block number that's approximately evenly distributed throughout the day
      const blockOffset = BigInt(i * sampleInterval)
      const sampleBlockNumber = latestBlockNumber - blockOffset
      if (sampleBlockNumber > 0n) {
        sampleBlockNumbers.push(sampleBlockNumber)
      }
    }

    // Fetch the sample blocks
    const blockPromises: Promise<Block>[] = sampleBlockNumbers.map((blockNumber) =>
      client.getBlock({
        blockNumber,
        includeTransactions: true,
      })
    )

    const sampleBlocks = await Promise.all(blockPromises)

    // Filter blocks to only include those from the last 24 hours
    const blocksFromLastDay = sampleBlocks.filter(
      (block) => Number(block.timestamp) >= oneDayAgoTimestamp
    )

    if (blocksFromLastDay.length === 0) {
      throw new Error('No blocks found from the last 24 hours')
    }

    // Calculate the total number of transactions in the sample
    const totalTransactions = blocksFromLastDay.reduce(
      (sum, block) => sum + block.transactions.length,
      0
    )

    // Calculate the average transactions per block
    const avgTransactionsPerBlock = totalTransactions / blocksFromLastDay.length

    // Calculate the average block time by looking at the time difference between blocks
    let totalBlockTimeSeconds = 0
    let validTimeDiffs = 0
    for (let i = 0; i < blocksFromLastDay.length - 1; i++) {
      const currentBlock = blocksFromLastDay[i]
      const nextBlock = blocksFromLastDay[i + 1]

      if (currentBlock && nextBlock && currentBlock.timestamp && nextBlock.timestamp) {
        const timeDiff =
          (Number(currentBlock.timestamp) - Number(nextBlock.timestamp)) / sampleInterval
        totalBlockTimeSeconds += Math.abs(timeDiff) // Use absolute value to handle any ordering issues
        validTimeDiffs++
      }
    }

    const avgBlockTimeSeconds = validTimeDiffs > 0 ? totalBlockTimeSeconds / validTimeDiffs : 12 // Default to 12s if we can't calculate

    // Calculate blocks per day based on the average block time
    const blocksPerDay = Math.floor((24 * 60 * 60) / avgBlockTimeSeconds)

    // Estimate total daily transactions
    const estimatedDailyTransactions = blocksPerDay * avgTransactionsPerBlock

    // Calculate TPS
    const tps = estimatedDailyTransactions / (24 * 60 * 60)

    return {
      transactionsPerSecond: parseFloat(tps.toFixed(2)),
      dailyTransactions: Math.floor(estimatedDailyTransactions),
      avgTransactionsPerBlock: Math.floor(avgTransactionsPerBlock),
      avgBlockTimeSeconds: parseFloat(avgBlockTimeSeconds.toFixed(1)),
      blocksPerDay,
      sampledBlocks: blocksFromLastDay.length,
    }
  } catch (error) {
    console.error('Error calculating TPS:', error)
    return {
      transactionsPerSecond: 0,
      dailyTransactions: 0,
      avgTransactionsPerBlock: 0,
      avgBlockTimeSeconds: 0,
      blocksPerDay: 0,
      sampledBlocks: 0,
    }
  }
})
