import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import AddressSearch from '@/components/AddressSearch'

// Create a mock for the Next.js router
const mockPush = jest.fn()

// Mock the Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}))

describe('AddressSearch Component', () => {
  it('renders the search input and button', () => {
    render(<AddressSearch />)

    // Check if input and button exist
    expect(screen.getByPlaceholderText('Enter Ethereum address (0x...)')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Search Address' })).toBeInTheDocument()
  })

  it('shows error message for empty submission', () => {
    render(<AddressSearch />)

    // Submit the form with empty input
    const button = screen.getByRole('button', { name: 'Search Address' })
    fireEvent.click(button)

    // Check if error message is displayed
    expect(screen.getByText('Please enter a valid Ethereum address')).toBeInTheDocument()
  })

  it('shows error message for invalid Ethereum address', () => {
    render(<AddressSearch />)

    // Enter invalid address and submit
    const input = screen.getByPlaceholderText('Enter Ethereum address (0x...)')
    fireEvent.change(input, { target: { value: '0xinvalid' } })

    const button = screen.getByRole('button', { name: 'Search Address' })
    fireEvent.click(button)

    // Check if error message is displayed
    expect(screen.getByText('Please enter a valid Ethereum address')).toBeInTheDocument()
  })

  it('navigates to address page for valid Ethereum address', () => {
    // Clear mock calls from previous tests
    mockPush.mockClear()

    render(<AddressSearch />)

    // Enter valid address and submit
    const validAddress = '0x1234567890123456789012345678901234567890'
    const input = screen.getByPlaceholderText('Enter Ethereum address (0x...)')
    fireEvent.change(input, { target: { value: validAddress } })

    const button = screen.getByRole('button', { name: 'Search Address' })
    fireEvent.click(button)

    // Check if router.push was called with the correct path
    expect(mockPush).toHaveBeenCalledWith(`/address/${validAddress}`)

    // Error message should not be displayed
    expect(screen.queryByText('Please enter a valid Ethereum address')).not.toBeInTheDocument()
  })

  it('clears error state when user types after an error', () => {
    render(<AddressSearch />)

    // Submit empty form to trigger error
    const button = screen.getByRole('button', { name: 'Search Address' })
    fireEvent.click(button)

    // Error should be visible
    expect(screen.getByText('Please enter a valid Ethereum address')).toBeInTheDocument()

    // Start typing to clear error
    const input = screen.getByPlaceholderText('Enter Ethereum address (0x...)')
    fireEvent.change(input, { target: { value: '0x' } })

    // Error should be gone
    expect(screen.queryByText('Please enter a valid Ethereum address')).not.toBeInTheDocument()
  })
})
