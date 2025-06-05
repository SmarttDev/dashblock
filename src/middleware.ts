import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { EthAddresseSchema } from '@/lib/schemas'

// This function can be marked `async` if using `await` inside
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check if the path is for an address page
  if (pathname.startsWith('/address/')) {
    const address = pathname.split('/')[2]

    // If the address is not a valid Ethereum address, redirect to homepage
    try {
      EthAddresseSchema.parse(address)
    } catch {
      const url = request.nextUrl.clone()
      console.log(request.url)
      url.pathname = '/'
      return NextResponse.redirect(url)
    }
  }
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: '/address/:path*',
}
