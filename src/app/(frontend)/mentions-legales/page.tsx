import type { Metadata } from 'next'
import { EnteteSimple } from '@/components/Pied'
import { getReglages } from '@/lib/donnees'

export const metadata: Metadata = { title: 'Mentions légales', description: 'Mentions légales et conditions de réservation.' }

export default async function Page() {
  const r = await getReglages()
  return (
    <>
      <EnteteSimple prenom={r.prenom} nom={r.nomFamille} />
      <main id="contenu" className="page">
        <h1>Mentions légales</h1>
        <div className="texte-legal">
          <h2>Éditrice du site</h2>
          <p>[Nom complet de Madame Touré ou de la structure], [forme juridique], NINEA [numéro], RCCM [numéro], [adresse], {r.ville}, Sénégal. E-mail : {r.email} · Téléphone : {r.telephone}.</p>
          <h2>Hébergement</h2>
          <p>[Nom de l&apos;hébergeur], [adresse], [site web].</p>
          <h2>Propriété intellectuelle</h2>
          <p>Les textes, photos, logos et vidéos de ce site sont protégés. Toute reproduction sans autorisation écrite est interdite. Les logos de références sont publiés avec l&apos;accord écrit de leurs titulaires.</p>
          <h2 id="conditions">Conditions de réservation</h2>
          <ul>
            <li>Une réservation n&apos;est confirmée qu&apos;après la réception du paiement de l&apos;acompte en ligne ({r.acomptePourcent} %), par carte bancaire ou Wave.</li>
            <li>Le créneau est bloqué {r.blocageMinutes} minutes pendant le paiement, puis libéré s&apos;il n&apos;est pas payé.</li>
            <li>Le reste du montant est réglé en boutique le jour du soin.</li>
            <li>Annulation et report : {r.conditionsAnnulation}</li>
            <li>Remboursement : [conditions à valider]. Il est effectué sur le moyen de paiement utilisé.</li>
          </ul>
        </div>
      </main>
    </>
  )
}
