import 'server-only'
import { cache } from 'react'
import { getPayloadClient } from './payload'

/** Données communes à toutes les pages (mises en cache pendant une requête) */
export const getReglages = cache(async () => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'reglages', depth: 1 })
})

export type Image = { url?: string | null; alt?: string; sizes?: { mobile?: { url?: string | null }; ordinateur?: { url?: string | null } } } | number | null | undefined

export const urlImage = (img: Image, taille: 'mobile' | 'ordinateur' = 'ordinateur') =>
  img && typeof img === 'object' ? img.sizes?.[taille]?.url || img.url || null : null

export const altImage = (img: Image, defaut = '') => (img && typeof img === 'object' ? img.alt || defaut : defaut)
