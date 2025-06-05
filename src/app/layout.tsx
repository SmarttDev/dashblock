import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Toaster } from 'sonner'
import '@/styles/globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'Ethereum Analytics Dashboard',
  description: 'On-chain metrics and portfolio analytics for Ethereum wallets',
}

import { ThemeToggle } from "@/components/ThemeToggle"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans`}>
        <div className="absolute top-4 right-4 z-50">
          <ThemeToggle />
        </div>
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  )
}
