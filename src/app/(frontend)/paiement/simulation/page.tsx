import { notFound } from 'next/navigation'
import { BoutonsSimulation } from './BoutonsSimulation'
import { fmtPrix } from '@/lib/format'
import { getPayloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Paiement (simulation)', robots: { index: false } }

/** Remplace la page sécurisée du prestataire tant que PAIEMENT_MODE=simulation */
export default async function Page({ searchParams }: { searchParams: Promise<{ j?: string }> }) {
  if ((process.env.PAIEMENT_MODE || 'simulation') !== 'simulation') notFound()
  const { j } = await searchParams
  const payload = await getPayloadClient()
  const { docs } = j ? await payload.find({ collection: 'reservations', depth: 0, limit: 1, where: { jeton: { equals: j } } }) : { docs: [] }
  const r = docs[0]
  if (!r) notFound()
  return (
    <main id="contenu" className="page" style={{ maxWidth: 480 }}>
      <div className="fenetre" style={{ border: '1px solid var(--bord)' }}>
        <p className="demo">Mode test : cette page remplace la page sécurisée {r.moyenPaiement === 'carte' ? 'de paiement par carte' : 'Wave'} du prestataire. Aucun argent ne circule.</p>
        <h1 style={{ fontSize: 28 }}>{r.moyenPaiement === 'carte' ? 'Paiement par carte' : 'Paiement Wave'}</h1>
        <p>Montant : <strong>{fmtPrix(r.acompte)}</strong><br /><span className="muted">Réf. {r.reference}</span></p>
        <BoutonsSimulation jeton={j!} />
      </div>
    </main>
  )
}
