import type { MetadataRoute } from 'next'

/** Tant que INDEXER_SITE n'est pas « oui », le site est caché aux moteurs de recherche (version de démonstration). */
export default function robots(): MetadataRoute.Robots {
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  if (process.env.INDEXER_SITE !== 'oui') return { rules: { userAgent: '*', disallow: '/' } }
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/paiement', '/reservation/confirmation'] }, sitemap: `${site}/sitemap.xml` }
}
