'use server'

import { cache } from 'react'
import { client } from '@/lib/data'

export interface AddressInfos {
  balance: bigint
  txCount: number
}
export const getAddressInfos = cache(async (address: `0x${string}`): Promise<AddressInfos> => {
  try {
    // Fetch basic address info
    const [balance, txCount] = await Promise.all([
      client.getBalance({ address }),
      client.getTransactionCount({ address }),
    ])

    return {
      balance,
      txCount,
    }
  } catch (error) {
    console.warn(error)
    return {
      balance: 0n,
      txCount: 0,
    }
  }
})
