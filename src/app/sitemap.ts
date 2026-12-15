import type { MetadataRoute } from 'next'
import { getPayloadClient } from '@/lib/payload'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'actualites', where: { publie: { equals: true } }, limit: 500, depth: 0 })
  return [
    { url: site, changeFrequency: 'weekly', priority: 1 },
    { url: `${site}/reservation`, priority: 0.8 },
    { url: `${site}/ma-reservation`, priority: 0.3 },
    { url: `${site}/mentions-legales`, priority: 0.1 },
    { url: `${site}/confidentialite`, priority: 0.1 },
    ...docs.map((a) => ({ url: `${site}/actualites/${a.slug}`, lastModified: a.updatedAt, priority: 0.6 })),
  ]
}
