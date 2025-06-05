'use client'

import React from 'react'
import { useAddressData } from '@/hooks/useAddressData'
import { formatEther, formatAddress, shortenHash, formatDate } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

interface AddressOverviewProps {
  address: `0x${string}`
}

export default function AddressOverview({ address }: AddressOverviewProps) {
  const { balance, txCount, tokens, nfts, transactions, isLoading, error } = useAddressData(address)

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-8">
        <Card>
          <CardHeader>
            <div className="bg-muted h-6 w-1/4 rounded"></div>
          </CardHeader>
          <CardContent>
            <div className="bg-muted mb-2 h-10 w-1/2 rounded"></div>
            <div className="bg-muted h-4 w-1/3 rounded"></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="bg-muted h-6 w-1/4 rounded"></div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-muted h-16 rounded"></div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="bg-muted h-6 w-1/4 rounded"></div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="bg-muted h-16 rounded"></div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Address Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-destructive">Failed to load address data: {error.message}</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-8">
      {/* Address Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Address Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-2 break-all">
            <span className="font-mono text-lg">{address}</span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <div className="text-muted-foreground text-sm">ETH Balance</div>
              <div className="text-2xl font-semibold">{formatEther(balance)} ETH</div>
            </div>
            <div>
              <div className="text-muted-foreground text-sm">Transaction Count</div>
              <div className="text-2xl font-semibold">{txCount}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Token Balances */}
        <Card>
          <CardHeader>
            <CardTitle>Token Balances</CardTitle>
          </CardHeader>
          <CardContent>
            {tokens.length === 0 ? (
              <div className="text-muted-foreground flex h-[400px] items-center justify-center">
                No tokens found for this address
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {tokens.map((token) => (
                  <div
                    key={token.address}
                    className="bg-muted/40 flex items-center gap-4 rounded-lg border p-4"
                  >
                    {token.logo ? (
                      <Image
                        src={token.logo}
                        alt={token.name}
                        width={40}
                        height={40}
                        className="rounded"
                      />
                    ) : (
                      <div className="bg-muted flex h-full w-12 items-center justify-center rounded">
                        <span className="text-muted-foreground text-xs">ETH</span>
                      </div>
                    )}
                    <div className="flex flex-1 items-center justify-between">
                      <div>
                        <div className="font-medium">{token.name || 'Ethereum'}</div>
                      </div>
                      <div className="text-right text-sm">
                        <div>
                          $
                          {(
                            (parseInt(token.balance) / Math.pow(10, token.decimals || 18)) *
                            Number(token.price)
                          ).toFixed(2)}
                        </div>
                        <div className="text-muted-foreground">
                          {(parseInt(token.balance) / Math.pow(10, token.decimals || 18)).toFixed(
                            4
                          )}{' '}
                          {token.symbol}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* NFTs */}
        <Card>
          <CardHeader>
            <CardTitle>NFTs</CardTitle>
          </CardHeader>
          <CardContent>
            {nfts.length === 0 ? (
              <div className="text-muted-foreground">No NFTs found for this address</div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                {nfts.map((nft) => (
                  <div
                    key={`${nft.address}-${nft.tokenId}`}
                    className="bg-muted/40 rounded-lg border p-4"
                  >
                    <div className="relative mb-2 aspect-square">
                      {nft.image ? (
                        <Image
                          src={nft.image}
                          alt={nft.name}
                          fill
                          className="rounded object-cover"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          priority
                        />
                      ) : (
                        <div className="bg-muted flex h-full w-full items-center justify-center rounded">
                          <span className="text-muted-foreground text-xs">No image</span>
                        </div>
                      )}
                    </div>
                    <div className="truncate font-medium">{nft.name}</div>
                    <div className="text-muted-foreground truncate text-xs">
                      {formatAddress(nft.address)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="text-muted-foreground">No recent transactions found</div>
          ) : (
            <div className="space-y-4">
              {transactions.map((tx) => (
                <div key={tx.hash} className="bg-muted/40 rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <a
                        href={`https://etherscan.io/tx/${tx.hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary font-mono hover:underline"
                      >
                        {shortenHash(tx.hash)}
                      </a>
                      <div className="mt-1 text-sm">
                        <span className="text-muted-foreground">From: </span>
                        <Link href={`/address/${tx.from}`} className="text-primary hover:underline">
                          {formatAddress(tx.from)}
                        </Link>
                        {tx.to && (
                          <>
                            <span className="text-muted-foreground"> To: </span>
                            <Link
                              href={`/address/${tx.to}`}
                              className="text-primary hover:underline"
                            >
                              {formatAddress(tx.to)}
                            </Link>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{formatEther(tx.value)} ETH</div>
                      <div className="text-muted-foreground text-xs">
                        {formatDate(tx.timestamp)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
