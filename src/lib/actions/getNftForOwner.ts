'use server'

import { cache } from 'react'
import { ALCHEMY_API_DOMAIN, alchemyApiKey } from '@/lib/data'
import { NftApiResponse, OwnedNFT } from '@/types'

export interface NFT {
  address: string
  tokenId: string
  name: string
  image: string
  collection: string
}

export const getNFTsForOwner = cache(async (address: string): Promise<NFT[]> => {
  const url = `${ALCHEMY_API_DOMAIN}data/v1/${alchemyApiKey}/assets/nfts/by-address`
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
    const { data } = (await response.json()) as NftApiResponse
    return data.ownedNfts.map((nft: OwnedNFT) => ({
      address: nft.contract.address,
      tokenId: nft.tokenId,
      name: nft.name,
      collection: nft.contract.name,
      image: nft.image.cachedUrl,
    }))
  } catch (error) {
    console.error(error)
    return []
  }
})
