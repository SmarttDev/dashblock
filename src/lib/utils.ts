import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { formatEther as ethersFormatEther } from 'ethers'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Formats a value in wei to ether string, e.g. 1e18 -> '1.0'
export function formatEther(value: string | bigint) {
  return ethersFormatEther(value)
}

// Formats an Ethereum address to 0x1234...abcd
export function formatAddress(address: string): string {
  return address.slice(0, 8) + '...' + address.slice(-8)
}

// Shortens a hash to 0x12345678abc... (11 chars total)
export function shortenHash(hash: string): string {
  return hash.slice(0, 11) + '...'
}

// Formats a date string or number to YYYY-MM-DD HH:mm
export function formatDate(date: string | number | Date): string {
  const d = new Date(date)
  return d
    .toLocaleString('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    .replace(/\//g, '-')
}

export function formatCurrency(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num)
}

/**
 * Calculate percentage change between two values
 * @param currentValue The current/latest value
 * @param previousValue The previous/earlier value
 * @returns Formatted percentage string with + or - prefix
 */
export function calculatePriceVariation(
  currentValue: number | string,
  previousValue: number | string
): string {
  const current = typeof currentValue === 'string' ? parseFloat(currentValue) : currentValue
  const previous = typeof previousValue === 'string' ? parseFloat(previousValue) : previousValue

  if (previous === 0) return '+0.00%' // Avoid division by zero

  const percentChange = ((current - previous) / previous) * 100
  const sign = percentChange >= 0 ? '+' : ''

  return `${sign}${percentChange.toFixed(2)}%`
}

/**
 * Convert hex gas price to Gwei
 * @param hexGasPrice Gas price in hex format (e.g., '0x6ee9ecf9')
 * @returns Gas price in Gwei as a number
 */
export function hexToGwei(hexGasPrice: string): number {
  // Parse hex string to decimal (base 16)
  const weiValue = parseInt(hexGasPrice, 16)

  // Convert Wei to Gwei (1 Gwei = 10^9 Wei)
  return weiValue / 1_000_000_000
}

/**
 * Format gas price with appropriate units
 * @param gweiValue Gas price in Gwei
 * @returns Formatted gas price string with units
 */
export function formatGasPrice(gweiValue: number): string {
  return `${gweiValue.toFixed(2)} Gwei`
}
