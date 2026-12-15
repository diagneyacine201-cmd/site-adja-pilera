import type { Metadata } from 'next'
import { ParcoursReservation } from '@/components/ParcoursReservation'
import { EnteteSimple } from '@/components/Pied'
import { getReglages } from '@/lib/donnees'
import { getPayloadClient } from '@/lib/payload'

export const metadata: Metadata = {
  title: 'Réserver une séance',
  description: 'Choisissez votre prestation, votre boutique et votre créneau, puis réglez l\'acompte en ligne par carte bancaire ou Wave.',
}
export const dynamic = 'force-dynamic'

export default async function Page({ searchParams }: { searchParams: Promise<{ prestation?: string }> }) {
  const payload = await getPayloadClient()
  const [r, prestations, boutiques, sp] = await Promise.all([
    getReglages(),
    payload.find({ collection: 'prestations', where: { actif: { equals: true } }, sort: 'ordre', limit: 50, depth: 0 }),
    payload.find({ collection: 'boutiques', sort: 'ordre', limit: 20, depth: 0 }),
    searchParams,
  ])
  return (
    <>
      <EnteteSimple prenom={r.prenom} nom={r.nomFamille} />
      <main id="contenu" className="page">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h1>Réserver un soin</h1>
          <p className="muted">Choisissez votre prestation, votre boutique et votre créneau, puis réglez l&apos;acompte en ligne.</p>
        </div>
        <ParcoursReservation
          prestations={prestations.docs.map((p) => ({ id: String(p.id), nom: p.nom, groupe: p.groupe, dureeMin: p.dureeMin, prix: p.prix ?? null }))}
          boutiques={boutiques.docs.map((b) => ({ id: String(b.id), nom: b.nom, horaires: b.horaires }))}
          acomptePourcent={r.acomptePourcent ?? 30}
          blocageMinutes={r.blocageMinutes ?? 15}
          reservableMois={r.reservableMois ?? 3}
          initiale={sp.prestation}
        />
      </main>
    </>
  )
}
