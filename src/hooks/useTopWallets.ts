import { useState, useEffect } from 'react'
import { fetchTopWallets, Wallet } from '@/lib/actions/fetchTopWallets'

interface WalletsData {
  wallets: Wallet[]
  isLoading: boolean
  error: Error | null
}

export function useTopWallets({
  limitBlocks = 5,
  topWallets = 5,
  initialData,
}: {
  limitBlocks?: number
  topWallets?: number
  initialData?: Wallet[]
}): WalletsData {
  const [data, setData] = useState<WalletsData>({
    wallets: initialData || [],
    isLoading: !initialData,
    error: null,
  })

  useEffect(() => {
    // Skip fetching if we already have initialData
    if (initialData) {
      return
    }
    
    const initData = async () => {
      try {
        const result = await fetchTopWallets({ limitBlocks, topWallets })

        setData({
          wallets: result,
          isLoading: false,
          error: null,
        })
      } catch (err) {
        setData({
          wallets: [],
          isLoading: false,
          error: err instanceof Error ? err : new Error('Unknown error'),
        })
      }
    }
    initData()
  }, [limitBlocks, topWallets, initialData])

  return data
}
