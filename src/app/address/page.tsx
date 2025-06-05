import React from 'react'
import AddressSearch from '@/components/AddressSearch'
// import AddressOverview from '@/components/AddressOverview'

export default function AddressPage() {
  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8">
          <h1 className="mb-4 text-3xl font-bold text-gray-900 dark:text-white">
            Ethereum Address Analytics
          </h1>
          <p className="mb-6 text-gray-600 dark:text-gray-300">
            Enter an Ethereum address to view detailed analytics and portfolio information
          </p>
          <AddressSearch />
        </header>

        <div className="card mb-8">{/* <AddressOverview /> */}</div>
      </div>
    </main>
  )
}
