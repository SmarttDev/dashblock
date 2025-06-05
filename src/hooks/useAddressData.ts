import { useState, useEffect } from 'react'
import { getNFTsForOwner, NFT } from '@/lib/actions/getNftForOwner'
import { getAddressInfos } from '@/lib/actions/getAddressInfos'
import { getTokensForOwner, Token } from '@/lib/actions/getTokensForOwner'

interface Transaction {
  hash: string
  from: string
  to: string | null
  value: string
  timestamp: number
  blockNumber: number
}

interface AddressData {
  address: string
  balance: string
  txCount: number
  tokens: Token[]
  nfts: NFT[]
  transactions: Transaction[]
  isLoading: boolean
  error: Error | null
}

// ERC20 ABI for token interactions
const ERC20_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function balanceOf(address) view returns (uint256)',
]

// Mock token data - in a real app, this would come from a database or API
const MOCK_TOKENS: Record<
  string,
  { address: string; name: string; symbol: string; decimals: number }
> = {
  '0xdac17f958d2ee523a2206206994597c13d831ec7': {
    address: '0xdac17f958d2ee523a2206206994597c13d831ec7',
    name: 'Tether USD',
    symbol: 'USDT',
    decimals: 6,
  },
  '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': {
    address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
    name: 'USD Coin',
    symbol: 'USDC',
    decimals: 6,
  },
  '0x6b175474e89094c44da98b954eedeac495271d0f': {
    address: '0x6b175474e89094c44da98b954eedeac495271d0f',
    name: 'Dai Stablecoin',
    symbol: 'DAI',
    decimals: 18,
  },
  '0x7d1afa7b718fb893db30a3abc0cfc608aacfebb0': {
    address: '0x7d1afa7b718fb893db30a3abc0cfc608aacfebb0',
    name: 'Matic Token',
    symbol: 'MATIC',
    decimals: 18,
  },
  '0x1f9840a85d5af5bf1d1762f925bdaddc4201f984': {
    address: '0x1f9840a85d5af5bf1d1762f925bdaddc4201f984',
    name: 'Uniswap',
    symbol: 'UNI',
    decimals: 18,
  },
}

export function useAddressData(address: `0x${string}`): AddressData {
  const [data, setData] = useState<AddressData>({
    address: address || '',
    balance: '0',
    txCount: 0,
    tokens: [],
    nfts: [],
    transactions: [],
    isLoading: true,
    error: null,
  })

  useEffect(() => {
    if (!address) {
      setData((prev) => ({ ...prev, isLoading: false }))
      return
    }

    const fetchAddressData = async () => {
      try {
        const { balance, txCount } = await getAddressInfos(address)
        // Fetch token balances (simplified for demo)
        // const tokenPromises = Object.values(MOCK_TOKENS).map(async (tokenInfo) => {
        //   try {
        //     const tokenContract = new ethers.Contract(tokenInfo.address, ERC20_ABI, provider)

        //     const balance = await tokenContract.balanceOf(address)

        //     return {
        //       address: tokenInfo.address,
        //       name: tokenInfo.name,
        //       symbol: tokenInfo.symbol,
        //       balance: balance.toString(),
        //       decimals: tokenInfo.decimals,
        //     }
        //   } catch (error) {
        //     console.error(`Error fetching token ${tokenInfo.symbol}:`, error)
        //     return null
        //   }
        // })

        // const tokens = (await Promise.all(tokenPromises))
        //   .filter((token): token is Token => token !== null)
        //   .filter((token) => BigInt(token.balance) > 0) // Only show tokens with non-zero balance

        // Get recent transactions
        // const blockNumber = await provider.getBlockNumber()
        // const blocks = await Promise.all(
        //   Array.from({ length: 5 }, (_, i) => provider.getBlock(blockNumber - i, true))
        // )

        // // Extract transactions for this address
        const transactions: Transaction[] = []

        // for (const block of blocks) {
        //   if (block && block.transactions) {
        //     for (const tx of block.transactions) {
        //       if (typeof tx !== 'string') {
        //         const from = tx.from.toLowerCase()
        //         const to = tx.to?.toLowerCase()
        //         const addressLower = address.toLowerCase()

        //         if (from === addressLower || to === addressLower) {
        //           transactions.push({
        //             hash: tx.hash,
        //             from: tx.from,
        //             to: tx.to,
        //             value: tx.value.toString(),
        //             timestamp: Number(block.timestamp),
        //             blockNumber: Number(block.number),
        //           })
        //         }
        //       }
        //     }
        //   }
        // }

        // Sort transactions by block number (descending)
        // transactions.sort((a, b) => b.blockNumber - a.blockNumber)

        const tokens = await getTokensForOwner(address)
        console.log(tokens)
        const nfts = await getNFTsForOwner(address)

        setData({
          address,
          balance: balance.toString(),
          txCount,
          tokens,
          nfts,
          transactions,
          isLoading: false,
          error: null,
        })
      } catch (err) {
        setData({
          address: address || '',
          balance: '0',
          txCount: 0,
          tokens: [],
          nfts: [],
          transactions: [],
          isLoading: false,
          error: err instanceof Error ? err : new Error('Unknown error'),
        })
      }
    }

    fetchAddressData()
  }, [address])

  return data
}
