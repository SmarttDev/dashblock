import React, { Suspense } from 'react'
import { LatestBlocks } from '@/components/LatestBlocks'
import { LatestTransactions } from '@/components/LatestTransactions'
// import TopContracts from '@/components/TopContracts'
import TopWallets from '@/components/TopWallets'
import SearchBar from '@/components/SearchBar'
import { SummaryHeader } from '@/components/SummaryHeader'
import { TransactionGrowth } from '@/components/TransactionGrowth'
// import { fetchTopContracts } from '@/lib/actions/fetchTopContracts'
import { fetchTopWallets } from '@/lib/actions/fetchTopWallets'
// import { DEFAULT_LAST_BLOCKS } from '@/lib/data'
import { CardSkeleton } from '@/components/CardSkeleton'

export default async function HomePage() {
  const topWalletsData = fetchTopWallets({ limitBlocks: 1, topWallets: 5 })
  // Initiate both requests in parallel
  const [/*topContractsData,*/ topWallets] = await Promise.all([
    // fetchTopContracts({ limitBlocks: DEFAULT_LAST_BLOCKS, topK: 5 }),
    topWalletsData,
  ])

  return (
    <main className="bg-background text-foreground min-h-screen">
      <div className="container mx-auto grid gap-6 px-4 py-8">
        <header className="mb-8">
          <h1 className="mb-4 text-3xl font-bold text-gray-900 dark:text-white">
            Ethereum Analytics Dashboard
          </h1>
          <p className="mb-6 text-gray-600 dark:text-gray-300">
            Explore on-chain metrics and network analytics for the Ethereum blockchain
          </p>
          <SearchBar />
        </header>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <SummaryHeader />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <LatestBlocks />
          <LatestTransactions />
        </div>
        <div className="grid grid-cols-1">
          <TransactionGrowth />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* <TopContracts initialData={topContractsData} /> */}
          <Suspense fallback={<CardSkeleton />}>
            <TopWallets initialData={topWallets} />
          </Suspense>
        </div>
      </div>
    </main>
  )
}
