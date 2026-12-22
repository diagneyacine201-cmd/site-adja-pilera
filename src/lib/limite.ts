import 'server-only'
import { headers } from 'next/headers'

/**
 * Limite simple du nombre de demandes par adresse IP, gardée en mémoire du serveur.
 * Sur Vercel, chaque instance a sa propre mémoire : c'est un frein contre les robots,
 * complété par des contrôles en base de données dans les actions sensibles.
 */
const seaux = new Map<string, number[]>()

export async function ipClient() {
  const h = await headers()
  return h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'inconnue'
}

/** Renvoie true si cette IP a déjà fait `max` demandes de ce type pendant la fenêtre. */
export async function tropDeDemandes(type: string, max: number, fenetreMinutes: number) {
  const maintenant = Date.now()
  const fenetre = fenetreMinutes * 60000
  const cle = `${type}:${await ipClient()}`
  const recentes = (seaux.get(cle) ?? []).filter((t) => maintenant - t < fenetre)
  const bloque = recentes.length >= max
  if (!bloque) recentes.push(maintenant)
  seaux.set(cle, recentes)

  // Ménage pour que la mémoire ne grossisse pas indéfiniment
  if (seaux.size > 5000) {
    for (const [k, v] of seaux) if (!v.some((t) => maintenant - t < 3600000)) seaux.delete(k)
  }
  return bloque
}

export const MESSAGE_LIMITE = 'Trop de demandes en peu de temps. Merci de patienter quelques minutes avant de réessayer.'
