import { SITE_URL } from '@/lib/site'
import 'server-only'
import { getPayloadClient } from './payload'
import { envoyerEmail } from './email'
import { dateLisible } from './format'

const SITE = SITE_URL

/**
 * Crée la demande de paiement chez le prestataire et renvoie l'adresse où envoyer la cliente.
 * - mode "simulation" : page de test interne (aucun argent ne circule)
 * - mode "paytech"    : API PayTech (carte, Wave, Orange Money)
 *   ⚠ À vérifier avec la documentation PayTech à jour avant la mise en production.
 */
export async function demanderPaiement(r: { reference: string; jeton: string; acompte: number; prestation: string; moyen: string }) {
  const mode = process.env.PAIEMENT_MODE || 'simulation'
  if (mode === 'simulation') return `/paiement/simulation?j=${r.jeton}`

  if (mode === 'paytech') {
    const rep = await fetch('https://paytech.sn/api/payment/request-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        API_KEY: process.env.PAYTECH_API_KEY || '',
        API_SECRET: process.env.PAYTECH_API_SECRET || '',
      },
      body: JSON.stringify({
        item_name: `Acompte — ${r.prestation}`,
        item_price: r.acompte,
        currency: 'XOF',
        ref_command: r.reference,
        command_name: `Réservation ${r.reference}`,
        env: process.env.PAYTECH_ENV || 'test',
        ipn_url: `${SITE}/paiement/ipn`,
        success_url: `${SITE}/reservation/confirmation?j=${r.jeton}`,
        cancel_url: `${SITE}/reservation/confirmation?j=${r.jeton}`,
        target_payment: r.moyen === 'wave' ? 'Wave' : 'Carte Bancaire',
        custom_field: JSON.stringify({ reference: r.reference }),
      }),
    })
    const data = await rep.json()
    if (!rep.ok || !data.redirect_url) throw new Error('Le prestataire de paiement ne répond pas. Réessayez dans un instant.')
    return data.redirect_url as string
  }
  throw new Error(`PAIEMENT_MODE inconnu : ${mode}`)
}

/**
 * Passe une réservation en « Confirmée ». Appelée UNIQUEMENT :
 * - par la notification serveur (webhook / IPN) signée du prestataire,
 * - ou par la page de simulation en mode test.
 * Jamais par le simple retour du navigateur.
 */
export async function marquerPayee(reference: string, transaction: string) {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'reservations', depth: 1, limit: 1, where: { reference: { equals: reference } } })
  const r = docs[0]
  if (!r) throw new Error('Réservation introuvable')
  if (r.statut === 'confirmee') return r // notification reçue deux fois : rien à refaire
  if (r.statut !== 'attente') throw new Error(`Réservation ${r.statut} : paiement à rembourser depuis le compte marchand`)

  const maj = await payload.update({ collection: 'reservations', id: r.id, depth: 1, data: { statut: 'confirmee', transaction } })
  const presta = typeof maj.prestation === 'object' ? maj.prestation.nom : ''
  const boutique = typeof maj.boutique === 'object' ? maj.boutique : null
  const reglages = await payload.findGlobal({ slug: 'reglages' })
  const texte = `Bonjour ${maj.prenom},\n\nVotre réservation ${maj.reference} est confirmée :\n${presta}, le ${dateLisible(maj.date)} à ${maj.heure}\nBoutique ${boutique?.nom ?? ''} — ${boutique?.adresse ?? ''}\n\nSuivre votre réservation : ${SITE}/ma-reservation (référence ${maj.reference} et votre e-mail)\n\n${reglages.conditionsAnnulation ?? ''}\n\nÀ bientôt,\n${reglages.prenom} ${reglages.nomFamille}`
  await envoyerEmail({ a: maj.email, sujet: `Réservation confirmée — ${maj.reference}`, texte, repondreA: reglages.email || undefined })
  if (reglages.email) await envoyerEmail({ a: reglages.email, sujet: `Nouvelle réservation ${maj.reference}`, repondreA: maj.email, texte: `${maj.prenom} ${maj.nom} (${maj.telephone}, ${maj.email})\n${presta} — ${dateLisible(maj.date)} ${maj.heure} — ${boutique?.nom ?? ''}` })
  return maj
}
