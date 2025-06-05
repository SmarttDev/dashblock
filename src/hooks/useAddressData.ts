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
        const transactions: Transaction[] = []

        const tokens = await getTokensForOwner(address)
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
