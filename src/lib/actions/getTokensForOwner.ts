'use server'

import { cache } from 'react'
import { ALCHEMY_API_DOMAIN, alchemyApiKey } from '@/lib/data'
import { TokensApiResponse, TokensApiResponseData } from '@/types'

export interface Token {
  address: string
  name: string
  symbol: string
  balance: string
  decimals: number
  price: string
  logo: string
  currency: string
}

export const getTokensForOwner = cache(async (address: string): Promise<Token[]> => {
  const url = `${ALCHEMY_API_DOMAIN}data/v1/${alchemyApiKey}/assets/tokens/by-address`
  const options = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      addresses: [{ address, networks: ['eth-mainnet'] }],
      withMetadata: true,
    }),
  }
  try {
    const response = await fetch(url, options)
    const { data } = (await response.json()) as TokensApiResponse
    return data.tokens.map((token: TokensApiResponseData) => ({
      name: token.tokenMetadata.name,
      symbol: token.tokenMetadata.symbol,
      balance: token.tokenBalance,
      decimals: token.tokenMetadata.decimals,
      address: token.tokenAddress,
      price: token.tokenPrices?.[0]?.value || '',
      logo: token.tokenMetadata.logo,
      currency: token.tokenPrices?.[0]?.currency || '',
    }))
  } catch (error) {
    console.error(error)
    return []
  }
})
