import { createHash, timingSafeEqual } from 'crypto'
import { marquerPayee } from '@/lib/paiement'

/**
 * Notification serveur (IPN) de PayTech : c'est ELLE qui confirme la réservation.
 * PayTech envoie les empreintes SHA-256 de la clé et du secret API ; on les compare aux nôtres.
 * ⚠ Noms des champs à revérifier avec la documentation PayTech avant la mise en production.
 */
const sha256 = (s: string) => createHash('sha256').update(s).digest('hex')
const egal = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))

export async function POST(req: Request) {
  if (process.env.PAIEMENT_MODE !== 'paytech') return new Response('Désactivé', { status: 404 })
  const form = await req.formData()
  const champ = (n: string) => String(form.get(n) ?? '')

  const cle = process.env.PAYTECH_API_KEY || '', secret = process.env.PAYTECH_API_SECRET || ''
  if (!cle || !egal(champ('api_key_sha256'), sha256(cle)) || !egal(champ('api_secret_sha256'), sha256(secret))) {
    return new Response('Signature invalide', { status: 403 })
  }
  if (champ('type_event') !== 'sale_complete') return new Response('Ignoré')

  try {
    await marquerPayee(champ('ref_command'), champ('token') || champ('ref_command'))
    return new Response('OK')
  } catch (e) {
    console.error('IPN PayTech :', e)
    return new Response('Erreur', { status: 500 })
  }
}
