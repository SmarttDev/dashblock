import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    domains: [
      'ethereum.org',
      'etherscan.io',
      'nft-cdn.alchemy.com',
      'static.alchemyapi.io',
      'ipfs.io',
      'cloudflare-ipfs.com',
      'gateway.pinata.cloud',
    ],
  },
}

export default nextConfig
