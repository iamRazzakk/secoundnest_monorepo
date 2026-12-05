import { NextResponse, type NextRequest } from 'next/server'
import { MOCK_TOKENS } from '@/lib/mock/tokens'

const TOKEN_FORMAT = /^[A-Za-z0-9_-]{1,128}$/

/**
 * Magic-link pages stream their shell immediately (Cache Components), so a token that turns out
 * invalid mid-render can only show the not-found UI with a 200. Catch the cases we can decide up
 * front here and answer with a real 404: malformed tokens, and unknown tokens in mock mode.
 */
export function proxy(request: NextRequest) {
  const token = decodeURIComponent(request.nextUrl.pathname.split('/')[2] ?? '')
  const mock = process.env.USE_MOCKS === 'true' || process.env.USE_MOCKS === '1'
  const known = !mock || (MOCK_TOKENS as readonly string[]).includes(token)
  if (TOKEN_FORMAT.test(token) && known) return NextResponse.next()
  // No route lives here, so Next renders app/not-found.tsx with a 404 status.
  return NextResponse.rewrite(new URL('/_invalid-link', request.url))
}

export const config = {
  matcher: '/j/:token/:path*',
}
