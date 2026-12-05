import { ImageResponse } from 'next/og'
import { AppIconImage } from '@/components/brand/app-icon-image'

const SIZES = [192, 512] as const

export function generateStaticParams() {
  return SIZES.map((size) => ({ size: String(size) }))
}

/** PNG app icons for the web app manifest (M13). */
export async function GET(_request: Request, ctx: RouteContext<'/pwa-icon/[size]'>) {
  const size = Number((await ctx.params).size)
  if (!SIZES.includes(size as (typeof SIZES)[number]))
    return new Response('Not found', { status: 404 })
  return new ImageResponse(<AppIconImage size={size} padded />, { width: size, height: size })
}
