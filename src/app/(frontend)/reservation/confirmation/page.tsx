import type { Metadata } from 'next'
import Link from 'next/link'
import { EnteteSimple } from '@/components/Pied'
import { getReglages } from '@/lib/donnees'
import { dateLisible } from '@/lib/format'
import { getPayloadClient } from '@/lib/payload'

export const metadata: Metadata = { title: 'Votre réservation', robots: { index: false } }
export const dynamic = 'force-dynamic'

/**
 * Page de retour après le paiement. Elle AFFICHE seulement le statut :
 * c'est la notification serveur du prestataire qui confirme la réservation.
 */
export default async function Page({ searchParams }: { searchParams: Promise<{ j?: string }> }) {
  const { j } = await searchParams
  const payload = await getPayloadClient()
  const [r, res] = await Promise.all([
    getReglages(),
    j ? payload.find({ collection: 'reservations', depth: 1, limit: 1, where: { jeton: { equals: j } } }) : null,
  ])
  const resa = res?.docs[0]
  const boutique = resa && typeof resa.boutique === 'object' ? resa.boutique : null
  const presta = resa && typeof resa.prestation === 'object' ? resa.prestation : null
  const confirmee = resa?.statut === 'confirmee'
  const wa = r.whatsapp && resa ? `https://wa.me/${r.whatsapp}?text=${encodeURIComponent(`Bonjour, j'ai réservé (réf. ${resa.reference}).`)}` : null

  return (
    <>
      <EnteteSimple prenom={r.prenom} nom={r.nomFamille} />
      <main id="contenu" className="page">
        <div className="resa-panneau">
          {!resa ? (
            <><h1>Réservation introuvable</h1><p className="muted">Ce lien n&apos;est pas valide. <Link href="/ma-reservation">Suivre une réservation</Link></p></>
          ) : !confirmee ? (
            <>
              <h1>Paiement en cours de vérification</h1>
              <p>Référence <strong>{resa.reference}</strong>. Si vous avez payé, la confirmation arrive dans quelques instants par e-mail.</p>
              <p className="muted">Si vous avez abandonné le paiement, le créneau sera libéré automatiquement après {r.blocageMinutes ?? 15} minutes et aucune somme n&apos;est prélevée.</p>
              <div className="resa-actions"><Link className="btn btn-retour" href="/reservation">Nouvelle réservation</Link><Link className="btn btn-or" href={`/reservation/confirmation?j=${j}`}>Actualiser</Link></div>
            </>
          ) : (
            <>
              <div className="confirme">
                <span className="coche"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg></span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <h1 style={{ fontSize: 30 }}>Paiement reçu, réservation confirmée</h1>
                  <span className="muted">Référence : <strong style={{ color: 'var(--texte)' }}>{resa.reference}</strong> · confirmation envoyée par e-mail</span>
                </div>
              </div>
              <p><strong>{presta?.nom}</strong> · {dateLisible(resa.date)} à {resa.heure} · {boutique?.nom}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <span className="surtitre">Vos contacts pour ce rendez-vous</span>
                <div className="cartes-contact">
                  <div><span className="muted" style={{ fontSize: 13 }}>WhatsApp · Madame Touré</span><span style={{ fontWeight: 600 }}>{r.telephone}</span>
                    {wa && <a className="btn btn-or btn-petit" style={{ alignSelf: 'flex-start', marginTop: 6 }} href={wa} target="_blank" rel="noopener">Écrire sur WhatsApp</a>}</div>
                  <div><span className="muted" style={{ fontSize: 13 }}>Boutique {boutique?.nom}</span><span style={{ fontWeight: 600 }}>{boutique?.adresse}</span><span className="muted" style={{ fontSize: 14 }}>{boutique?.horaires}{boutique?.telephone ? ' · ' + boutique.telephone : ''}</span>
                    {boutique?.lienCarte && <a className="btn btn-ligne btn-petit" style={{ alignSelf: 'flex-start', marginTop: 6 }} href={boutique.lienCarte} target="_blank" rel="noopener">Itinéraire ↗</a>}</div>
                  <div><span className="muted" style={{ fontSize: 13 }}>E-mail professionnel</span><span style={{ fontWeight: 600 }}>{r.email}</span></div>
                  <div><span className="muted" style={{ fontSize: 13 }}>Modifier ou annuler</span><span style={{ fontSize: 14, lineHeight: 1.5 }}>{r.conditionsAnnulation}</span></div>
                </div>
              </div>
              <ul className="suivi">
                <li className="fait">Acompte reçu ({resa.moyenPaiement === 'carte' ? 'Carte bancaire' : 'Wave'})</li>
                <li className="fait">Réservation confirmée</li>
                <li>Rappel la veille</li>
                <li>Soin réalisé · reste réglé en boutique</li>
              </ul>
              <div className="resa-actions"><Link className="btn btn-retour" href="/reservation">Nouvelle réservation</Link><Link className="btn btn-or" href="/">Retour au site</Link></div>
            </>
          )}
        </div>
      </main>
    </>
  )
}
