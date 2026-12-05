import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  // Portal pages (/j/*) stay crawlable only so crawlers see their noindex header and meta.
  return { rules: { userAgent: '*', allow: '/', disallow: ['/api/'] } }
}
