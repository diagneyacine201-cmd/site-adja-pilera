'use server'

import { randomBytes } from 'crypto'
import type { Where } from 'payload'
import { creneauEncoreLibre, creneauxDisponibles, joursDuMois } from '@/lib/creneaux'
import { envoyerEmail } from '@/lib/email'
import { acompte } from '@/lib/format'
import { demanderPaiement, marquerPayee } from '@/lib/paiement'
import { MESSAGE_LIMITE, tropDeDemandes } from '@/lib/limite'
import { getPayloadClient } from '@/lib/payload'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const propre = (s: unknown, max = 200) => String(s ?? '').trim().slice(0, max)

export async function actionJours(prestation: string, boutique: string, annee: number, mois: number) {
  if (await tropDeDemandes('calendrier', 120, 1)) return []
  return joursDuMois(prestation, boutique, annee, mois)
}

export async function actionCreneaux(prestation: string, boutique: string, date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return []
  if (await tropDeDemandes('calendrier', 120, 1)) return []
  return creneauxDisponibles(prestation, boutique, date)
}

type Demande = {
  prestation: string; boutique: string; date: string; heure: string
  nom: string; prenom: string; telephone: string; email: string; moyen: 'wave' | 'carte'; conditions: boolean
}

export async function actionReserver(d: Demande): Promise<{ ok: true; url: string } | { ok: false; erreur: string }> {
  const nom = propre(d.nom, 80), prenom = propre(d.prenom, 80), telephone = propre(d.telephone, 30), email = propre(d.email, 120).toLowerCase()
  if (!nom || !prenom || !telephone || !EMAIL.test(email)) return { ok: false, erreur: 'Merci de remplir vos coordonnées (e-mail valide).' }
  if (!d.conditions) return { ok: false, erreur: 'Merci d\'accepter les conditions de réservation.' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date) || !/^\d{2}:\d{2}$/.test(d.heure)) return { ok: false, erreur: 'Créneau invalide.' }

  if (await tropDeDemandes('reserver', 5, 10)) return { ok: false, erreur: MESSAGE_LIMITE }

  const payload = await getPayloadClient()

  // Contre les robots qui bloquent des créneaux sans payer
  const enAttente: Where = { and: [{ statut: { equals: 'attente' } }, { expireLe: { greater_than: new Date().toISOString() } }] }
  const [memeCliente, totalAttente] = await Promise.all([
    payload.count({ collection: 'reservations', where: { and: [enAttente, { or: [{ email: { equals: email } }, { telephone: { equals: telephone } }] }] } }),
    payload.count({ collection: 'reservations', where: enAttente }),
  ])
  if (memeCliente.totalDocs >= 2) return { ok: false, erreur: 'Vous avez déjà une réservation en attente de paiement. Terminez-la ou patientez 15 minutes.' }
  if (totalAttente.totalDocs >= 30) return { ok: false, erreur: 'Beaucoup de réservations sont en cours. Merci de réessayer dans quelques minutes.' }

  if (!(await creneauEncoreLibre(d.prestation, d.boutique, d.date, d.heure))) {
    return { ok: false, erreur: 'Ce créneau vient d\'être pris. Choisissez-en un autre.' }
  }
  const [presta, reglages] = await Promise.all([
    payload.findByID({ collection: 'prestations', id: d.prestation, depth: 0 }),
    payload.findGlobal({ slug: 'reglages' }),
  ])
  if (presta.prix == null) return { ok: false, erreur: 'Le tarif de cette prestation n\'est pas encore fixé. Contactez-nous.' }

  const montantAcompte = acompte(presta.prix, reglages.acomptePourcent ?? 30) ?? 0
  const jeton = randomBytes(24).toString('hex')
  const annee = new Date().getFullYear()
  const expireLe = new Date(Date.now() + (reglages.blocageMinutes ?? 15) * 60000).toISOString()

  // Référence AP-AAAA-NNNN ; on réessaie si deux réservations prennent le même numéro
  let reference = ''
  for (let essai = 0; essai < 5 && !reference; essai++) {
    const { totalDocs } = await payload.count({ collection: 'reservations', where: { reference: { contains: `AP-${annee}-` } } })
    const candidate = `AP-${annee}-${String(totalDocs + 1 + essai).padStart(4, '0')}`
    try {
      await payload.create({
        collection: 'reservations',
        data: {
          reference: candidate, statut: 'attente', prestation: Number(d.prestation), boutique: Number(d.boutique),
          date: d.date, heure: d.heure, dureeMin: presta.dureeMin, nom, prenom, telephone, email,
          moyenPaiement: d.moyen === 'carte' ? 'carte' : 'wave', montantTotal: presta.prix, acompte: montantAcompte, expireLe, jeton,
        },
      })
      reference = candidate
    } catch { /* numéro déjà pris : essai suivant */ }
  }
  if (!reference) return { ok: false, erreur: 'Erreur technique, merci de réessayer.' }

  // Deux clientes au même moment : seule la première réservation enregistrée est gardée
  if (!(await creneauEncoreLibre(d.prestation, d.boutique, d.date, d.heure, reference))) {
    await payload.update({ collection: 'reservations', where: { reference: { equals: reference } }, data: { statut: 'expiree' } })
    return { ok: false, erreur: 'Ce créneau vient d\'être pris. Choisissez-en un autre.' }
  }

  try {
    const url = await demanderPaiement({ reference, jeton, acompte: montantAcompte, prestation: presta.nom, moyen: d.moyen })
    return { ok: true, url }
  } catch (e) {
    return { ok: false, erreur: (e as Error).message }
  }
}

/** Mode test uniquement : simule la notification du prestataire */
export async function actionSimulerPaiement(jeton: string, reussi: boolean) {
  if ((process.env.PAIEMENT_MODE || 'simulation') !== 'simulation') throw new Error('Simulation désactivée')
  if (await tropDeDemandes('simulation', 5, 10)) throw new Error(MESSAGE_LIMITE)
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'reservations', depth: 0, limit: 1, where: { jeton: { equals: propre(jeton, 60) } } })
  if (!docs[0]) throw new Error('Réservation introuvable')
  if (reussi) await marquerPayee(docs[0].reference, 'SIMULATION-' + Date.now())
}

const LIBELLES: Record<string, string> = {
  attente: 'En attente de paiement', confirmee: 'Confirmée', expiree: 'Expirée', annulee: 'Annulée', realisee: 'Réalisée',
}

export async function actionSuivre(reference: string, email: string) {
  const ref = propre(reference, 20).toUpperCase(), mail = propre(email, 120).toLowerCase()
  if (!ref || !mail) return null
  if (await tropDeDemandes('suivre', 10, 10)) return { limite: true as const }
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'reservations', depth: 1, limit: 1,
    where: { and: [{ reference: { equals: ref } }, { email: { equals: mail } }] },
  })
  const r = docs[0]
  if (!r) return null
  const expiree = r.statut === 'attente' && r.expireLe && new Date(r.expireLe).getTime() < Date.now()
  return {
    reference: r.reference,
    statut: LIBELLES[expiree ? 'expiree' : r.statut] ?? r.statut,
    confirmee: r.statut === 'confirmee' || r.statut === 'realisee',
    prestation: typeof r.prestation === 'object' ? r.prestation.nom : '',
    boutique: typeof r.boutique === 'object' ? r.boutique.nom : '',
    date: r.date, heure: r.heure,
  }
}

export async function actionContact(f: { nom: string; prenom: string; email: string; objet: string; message: string; consentement: boolean; piege: string }) {
  if (f.piege) return { ok: true } // robot : on fait semblant
  const nom = propre(f.nom, 80), prenom = propre(f.prenom, 80), email = propre(f.email, 120), objet = propre(f.objet, 150), message = propre(f.message, 5000)
  if (!nom || !prenom || !objet || !message) return { ok: false, erreur: 'Merci de remplir tous les champs.' }
  if (!EMAIL.test(email)) return { ok: false, erreur: 'L\'adresse e-mail ne semble pas valide.' }
  if (!f.consentement) return { ok: false, erreur: 'Merci de cocher la case de consentement.' }
  if (await tropDeDemandes('contact', 3, 10)) return { ok: false, erreur: MESSAGE_LIMITE }
  const payload = await getPayloadClient()
  const uneHeure = new Date(Date.now() - 3600000).toISOString()
  const { totalDocs: recents } = await payload.count({ collection: 'messages', where: { and: [{ email: { equals: email } }, { createdAt: { greater_than: uneHeure } }] } })
  if (recents >= 3) return { ok: false, erreur: MESSAGE_LIMITE }
  await payload.create({ collection: 'messages', data: { nom, prenom, email, objet, message } })
  const reglages = await payload.findGlobal({ slug: 'reglages' })
  await envoyerEmail({ a: email, sujet: 'Nous avons bien reçu votre message', repondreA: reglages.email || undefined, texte: `Bonjour ${prenom},\n\nMerci pour votre message « ${objet} ». Nous l’avons bien reçu et nous vous répondons rapidement.\n\nÀ très bientôt,\n${reglages.prenom} ${reglages.nomFamille}` })
  if (reglages.email) await envoyerEmail({ a: reglages.email, sujet: `Nouveau message : ${objet}`, repondreA: email, texte: `${prenom} ${nom} <${email}>\n\n${message}` })
  return { ok: true }
}
