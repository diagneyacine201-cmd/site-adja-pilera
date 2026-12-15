import type { Metadata } from 'next'
import { EnteteSimple } from '@/components/Pied'
import { getReglages } from '@/lib/donnees'
import { FormulaireSuivi } from './FormulaireSuivi'

export const metadata: Metadata = { title: 'Suivre ma réservation', description: 'Consultez le statut de votre réservation avec votre référence et votre e-mail.' }

export default async function Page() {
  const r = await getReglages()
  return (
    <>
      <EnteteSimple prenom={r.prenom} nom={r.nomFamille} />
      <main id="contenu" className="page">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h1>Suivre ma réservation</h1>
          <p className="muted">Saisissez la référence reçue par e-mail (format AP-AAAA-NNNN) et l&apos;adresse e-mail utilisée lors de la réservation.</p>
        </div>
        <FormulaireSuivi />
      </main>
    </>
  )
}
