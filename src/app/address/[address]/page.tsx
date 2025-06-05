import React, { use } from 'react'
import { ArrowLeft } from 'lucide-react'
import AddressOverview from '@/components/AddressOverview'
import Link from 'next/link'

interface AddressPageProps extends React.PropsWithChildren {
  params: Promise<{ address: `0x${string}` }>
}

export default function AddressPage({ params }: AddressPageProps) {
  const { address } = use(params)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <Link href="/" className="text-primary hover:text-primary/90 flex items-center">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
        </Link>
      </div>

      <h1 className="mb-8 text-3xl font-bold">Address Details</h1>

      <AddressOverview address={address} />
    </div>
  )
}
