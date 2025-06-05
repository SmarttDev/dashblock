import { z } from 'zod/v4'

// Ethereum address validation schema
export const EthAddresseSchema = z
  .string()
  .trim()
  .regex(/^0x[a-fA-F0-9]{40}$/, { message: 'Invalid Ethereum address format' })

export const AddressSchema = z.object({
  address: EthAddresseSchema,
})

// Define the form type
export type AddressFormValues = z.infer<typeof AddressSchema>
