'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema'
import { useForm } from 'react-hook-form'
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form'
import { AddressSchema, AddressFormValues } from '@/lib/schemas'

export default function SearchBar() {
  const router = useRouter()

  const form = useForm<AddressFormValues>({
    resolver: standardSchemaResolver(AddressSchema),
    defaultValues: {
      address: '',
    },
  })

  const onSubmit = (data: AddressFormValues) => {
    // Form is already validated by Zod
    router.push(`/address/${data.address}`)
  }

  const onError = () => {
    toast.error('Please enter a valid Ethereum address')
  }

  return (
    <div className="w-full max-w-2xl">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit, onError)} className="flex w-full gap-2">
          <div className="flex-grow">
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      placeholder="Search by Ethereum address (0x...)"
                      className="w-full"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
          <Button type="submit">Search</Button>
        </form>
      </Form>
    </div>
  )
}
