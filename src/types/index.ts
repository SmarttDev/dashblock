export interface TokensApiResponseData {
  network: string
  address: string
  tokenAddress: string
  tokenBalance: string
  tokenMetadata: {
    decimals: number
    logo: string
    name: string
    symbol: string
  }
  tokenPrices: {
    currency: string
    value: string
    lastUpdatedAt: string
  }[]
}

export interface TokensApiResponse {
  data: {
    tokens: TokensApiResponseData[]
    pageKey: string | null
  }
}

export interface OwnedNFT {
  network: string
  address: string
  contract: {
    address: string
    name: string
    symbol: string
    totalSupply: string
    tokenType: string
    contractDeployer: string
    deployedBlockNumber: number
    openseaMetadata: {
      floorPrice: number
      collectionName: string
      safelistRequestStatus: string
      imageUrl: string
      description: string
      externalUrl: string
      twitterUsername: string
      discordUrl: string
      lastIngestedAt: string
    }
    isSpam: string
    spamClassifications: string[]
  }
  tokenId: string
  tokenType: string
  name: string
  description: string
  image: {
    cachedUrl: string
    thumbnailUrl: string
    pngUrl: string
    contentType: string
    size: number
    originalUrl: string
  }
  raw: {
    tokenUri: string
    metadata: {
      image: string
      name: string
      description: string
      attributes: [
        {
          value: string
          trait_type: string
        },
      ]
    }
    error: string
  }
  collection: {
    name: string
    slug: string
    externalUrl: string
    bannerImageUrl: string
  }
  tokenUri: string
  timeLastUpdated: string
  acquiredAt: {
    blockTimestamp: string
    blockNumber: string
  }
}

export interface NftApiResponse {
  data: {
    ownedNfts: OwnedNFT[]
    totalCount: number
    pageKey: string | null
  }
}
