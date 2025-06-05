'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default function AddressSearch() {
  const [address, setAddress] = useState('')
  const [isValid, setIsValid] = useState(true)
  const router = useRouter()

  const validateEthereumAddress = (address: string): boolean => {
    return /^0x[a-fA-F0-9]{40}$/.test(address)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!address.trim()) {
      setIsValid(false)
      return
    }

    const isValidAddress = validateEthereumAddress(address)
    setIsValid(isValidAddress)

    if (isValidAddress) {
      router.push(`/address/${address}`)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-2xl">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="flex-grow">
          <Input
            type="text"
            placeholder="Enter Ethereum address (0x...)"
            className={cn(!isValid && 'border-destructive focus-visible:ring-destructive')}
            value={address}
            onChange={(e) => {
              setAddress(e.target.value)
              setIsValid(true)
            }}
          />
          {!isValid && (
            <p className="mt-1 text-sm text-destructive">Please enter a valid Ethereum address</p>
          )}
        </div>
        <Button type="submit" className="whitespace-nowrap">
          Search Address
        </Button>
      </div>
    </form>
  )
}
