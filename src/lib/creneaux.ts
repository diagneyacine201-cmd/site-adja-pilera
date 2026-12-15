import 'server-only'
import { getPayloadClient } from './payload'
import { hhmm, minutes } from './format'

/**
 * Calcul des créneaux libres.
 * Heure de Dakar = UTC (pas d'heure d'été) : toutes les dates sont traitées en UTC.
 *
 * Madame Touré ne peut pas être dans deux boutiques à la fois : un rendez-vous
 * bloque l'horaire dans TOUTES les boutiques (constante ci-dessous).
 */
const CONFLIT_TOUTES_BOUTIQUES = true
const PAS_MINUTES = 60

type Reglages = { delaiMinHeures?: number | null; joursFermes?: string[] | null; seancesMaxParJour?: number | null; reservableMois?: number | null }
type Boutique = { id: number | string; ouverture: number; fermeture: number }
type Occupation = { boutique: string; debut: number; fin: number } // en ms UTC

const idDe = (v: unknown) => String(typeof v === 'object' && v !== null ? (v as { id: unknown }).id : v)
const debutJour = (iso: string) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)))

/** Réservations qui occupent un créneau : confirmées, réalisées, ou en attente encore bloquées */
async function occupations(du: string, au: string): Promise<{ resas: Occupation[]; parJour: Record<string, number> }> {
  const payload = await getPayloadClient()
  const maintenant = new Date().toISOString()
  const { docs } = await payload.find({
    collection: 'reservations',
    depth: 0,
    limit: 1000,
    pagination: false,
    where: {
      and: [
        { date: { greater_than_equal: du } },
        { date: { less_than_equal: au } },
        { or: [
          { statut: { in: ['confirmee', 'realisee'] } },
          { and: [{ statut: { equals: 'attente' } }, { expireLe: { greater_than: maintenant } }] },
        ] },
      ],
    },
  })
  const parJour: Record<string, number> = {}
  const resas = docs.map((r) => {
    parJour[r.date] = (parJour[r.date] || 0) + 1
    const debut = debutJour(r.date) + minutes(r.heure) * 60000
    return { boutique: idDe(r.boutique), debut, fin: debut + r.dureeMin * 60000 }
  })
  return { resas, parJour }
}

async function indisponibilites(du: string, au: string): Promise<Occupation[]> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'indisponibilites',
    depth: 0,
    pagination: false,
    overrideAccess: true,
    where: { and: [{ du: { less_than_equal: au + 'T23:59:59.999Z' } }, { au: { greater_than_equal: du + 'T00:00:00.000Z' } }] },
  })
  return docs.map((d) => ({ boutique: d.boutique ? idDe(d.boutique) : '*', debut: new Date(d.du).getTime(), fin: new Date(d.au).getTime() }))
}

function creneauxDuJour(
  iso: string, boutique: Boutique, dureeMin: number, reglages: Reglages,
  resas: Occupation[], indispos: Occupation[], parJour: Record<string, number>, ignorer?: { debut: number; boutique: string },
) {
  const jour0 = debutJour(iso)
  const jourSemaine = String(new Date(jour0).getUTCDay())
  if ((reglages.joursFermes || []).includes(jourSemaine)) return []
  const max = reglages.seancesMaxParJour || 0
  const complet = max > 0 && (parJour[iso] || 0) >= max
  const limite = Date.now() + (reglages.delaiMinHeures ?? 24) * 3600000
  const b = String(boutique.id)
  const out: { heure: string; libre: boolean }[] = []
  for (let m = boutique.ouverture * 60; m + dureeMin <= boutique.fermeture * 60; m += PAS_MINUTES) {
    const debut = jour0 + m * 60000
    const fin = debut + dureeMin * 60000
    const chevauche = (o: Occupation) => debut < o.fin && fin > o.debut
    const pris = resas.some((o) => (CONFLIT_TOUTES_BOUTIQUES || o.boutique === b) && chevauche(o) && !(ignorer && o.debut === ignorer.debut && o.boutique === ignorer.boutique))
    const bloque = indispos.some((o) => (o.boutique === '*' || o.boutique === b) && chevauche(o))
    out.push({ heure: hhmm(m), libre: !complet && !pris && !bloque && debut >= limite })
  }
  return out
}

async function charger(prestationId: string, boutiqueId: string) {
  const payload = await getPayloadClient()
  const [prestation, boutique, reglages] = await Promise.all([
    payload.findByID({ collection: 'prestations', id: prestationId, depth: 0 }),
    payload.findByID({ collection: 'boutiques', id: boutiqueId, depth: 0 }),
    payload.findGlobal({ slug: 'reglages', depth: 0 }),
  ])
  if (!prestation?.actif) throw new Error('Prestation indisponible')
  return { prestation, boutique: boutique as Boutique, reglages: reglages as Reglages }
}

/** Jours du mois et s'il reste au moins un créneau libre */
export async function joursDuMois(prestationId: string, boutiqueId: string, annee: number, mois: number) {
  const { prestation, boutique, reglages } = await charger(prestationId, boutiqueId)
  const nb = new Date(Date.UTC(annee, mois + 1, 0)).getUTCDate()
  const iso = (j: number) => `${annee}-${String(mois + 1).padStart(2, '0')}-${String(j).padStart(2, '0')}`
  const du = iso(1), au = iso(nb)
  const [{ resas, parJour }, indispos] = await Promise.all([occupations(du, au), indisponibilites(du, au)])
  const horizon = Date.now() + (reglages.reservableMois ?? 3) * 31 * 86400000
  const jours: { date: string; libre: boolean }[] = []
  for (let j = 1; j <= nb; j++) {
    const d = iso(j)
    const libre = debutJour(d) <= horizon && creneauxDuJour(d, boutique, prestation.dureeMin, reglages, resas, indispos, parJour).some((c) => c.libre)
    jours.push({ date: d, libre })
  }
  return jours
}

export async function creneauxDisponibles(prestationId: string, boutiqueId: string, date: string) {
  const { prestation, boutique, reglages } = await charger(prestationId, boutiqueId)
  const [{ resas, parJour }, indispos] = await Promise.all([occupations(date, date), indisponibilites(date, date)])
  return creneauxDuJour(date, boutique, prestation.dureeMin, reglages, resas, indispos, parJour)
}

/** Vérifie qu'un créneau est encore libre (en ignorant éventuellement la réservation qu'on vient de créer) */
export async function creneauEncoreLibre(prestationId: string, boutiqueId: string, date: string, heure: string, ignorerReference?: string) {
  const payload = await getPayloadClient()
  const { prestation, boutique, reglages } = await charger(prestationId, boutiqueId)
  const [{ resas, parJour }, indispos] = await Promise.all([occupations(date, date), indisponibilites(date, date)])
  let ignorer: { debut: number; boutique: string } | undefined
  if (ignorerReference) {
    ignorer = { debut: debutJour(date) + minutes(heure) * 60000, boutique: String(boutique.id) }
    parJour[date] = Math.max(0, (parJour[date] || 1) - 1)
    // Si une AUTRE réservation a pris exactement le même horaire avant nous, elle gagne
    const { docs } = await payload.find({
      collection: 'reservations', depth: 0, pagination: false,
      where: { and: [{ date: { equals: date } }, { reference: { not_equals: ignorerReference } }, { statut: { in: ['attente', 'confirmee'] } }] },
    })
    const moi = await payload.find({ collection: 'reservations', depth: 0, limit: 1, where: { reference: { equals: ignorerReference } } })
    const monId = Number(moi.docs[0]?.id)
    const debutMoi = ignorer.debut, finMoi = debutMoi + prestation.dureeMin * 60000
    const conflitAnterieur = docs.some((r) => {
      if (r.statut === 'attente' && (!r.expireLe || new Date(r.expireLe).getTime() < Date.now())) return false
      if (!CONFLIT_TOUTES_BOUTIQUES && idDe(r.boutique) !== String(boutique.id)) return false
      const d = debutJour(r.date) + minutes(r.heure) * 60000
      return debutMoi < d + r.dureeMin * 60000 && finMoi > d && Number(r.id) < monId
    })
    if (conflitAnterieur) return false
    // Les autres occupations (hors nous) sont déjà vérifiées ci-dessus
    return creneauxDuJour(date, boutique, prestation.dureeMin, reglages, [], indispos, parJour).some((c) => c.heure === heure && c.libre)
  }
  return creneauxDuJour(date, boutique, prestation.dureeMin, reglages, resas, indispos, parJour, ignorer).some((c) => c.heure === heure && c.libre)
}
