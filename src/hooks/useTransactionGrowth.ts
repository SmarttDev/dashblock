import { useState, useEffect } from 'react'
import { fetchTransactionGrowth } from '@/lib/actions/fetchTransactionGrowth'

interface DataPoint {
  date: string
  txCount: number
}

interface TransactionGrowthData {
  data: DataPoint[]
  isLoading: boolean
  error: Error | null
}

export function useTransactionGrowth({ days = 7 }: { days?: number }): TransactionGrowthData {
  const [data, setData] = useState<TransactionGrowthData>({
    data: [],
    isLoading: true,
    error: null,
  })

  useEffect(() => {
    const initData = async () => {
      try {
        const result = await fetchTransactionGrowth(days)

        setData({
          data: result,
          isLoading: false,
          error: null,
        })
      } catch (err) {
        setData({
          data: [],
          isLoading: false,
          error: err instanceof Error ? err : new Error('Unknown error'),
        })
      }
    }

    initData()
  }, [days])

  return data
}
