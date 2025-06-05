import { useState, useEffect } from 'react'
import { fetchTopContracts, Contract } from '@/lib/actions/fetchTopContracts'

interface ContractsData {
  contracts: Contract[]
  isLoading: boolean
  error: Error | null
}

export function useTopContracts({
  limitBlocks = 5,
  topK = 5,
  initialData,
}: {
  limitBlocks?: number
  topK?: number
  initialData?: Contract[]
}): ContractsData {
  const [data, setData] = useState<ContractsData>({
    contracts: initialData || [],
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
        const result = await fetchTopContracts({ limitBlocks, topK })

        setData({
          contracts: result,
          isLoading: false,
          error: null,
        })
      } catch (err) {
        setData({
          contracts: [],
          isLoading: false,
          error: err instanceof Error ? err : new Error('Unknown error'),
        })
      }
    }

    initData()
  }, [limitBlocks, topK, initialData])

  return data
}
