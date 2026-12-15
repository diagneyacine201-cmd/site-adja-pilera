import type { Metadata } from 'next'
import { EnteteSimple } from '@/components/Pied'
import { getReglages } from '@/lib/donnees'
import { ChoixCookies } from './ChoixCookies'

export const metadata: Metadata = { title: 'Politique de confidentialité', description: 'Données personnelles collectées, finalités, durée de conservation et vos droits.' }

export default async function Page() {
  const r = await getReglages()
  return (
    <>
      <EnteteSimple prenom={r.prenom} nom={r.nomFamille} />
      <main id="contenu" className="page">
        <h1>Politique de confidentialité</h1>
        <div className="texte-legal">
          <p>Ce site respecte la loi sénégalaise n° 2008-12 du 25 janvier 2008 sur la protection des données à caractère personnel. Le traitement a été déclaré auprès de la Commission de protection des données personnelles (CDP) sous le numéro [à compléter].</p>
          <h2>Données collectées</h2>
          <ul>
            <li><strong>Formulaire de contact</strong> : nom, prénom, e-mail, objet et message.</li>
            <li><strong>Réservation</strong> : nom, prénom, téléphone, e-mail, prestation, boutique, date et heure, statut du paiement. Aucune information de santé n&apos;est demandée.</li>
            <li><strong>Mesure d&apos;audience</strong> : uniquement si vous l&apos;acceptez dans le bandeau cookies.</li>
          </ul>
          <h2>Paiement</h2>
          <p>Le paiement se fait sur la page sécurisée du prestataire ([nom du prestataire]). Aucune donnée bancaire n&apos;est enregistrée sur ce site.</p>
          <h2>Finalités</h2>
          <p>Répondre à vos demandes, gérer vos rendez-vous, vous envoyer la confirmation et le rappel de votre séance, tenir la comptabilité.</p>
          <h2>Durée de conservation</h2>
          <p>Messages : [12 mois]. Réservations et paiements : [durée légale comptable]. Statistiques : [13 mois maximum].</p>
          <h2>Vos droits</h2>
          <p>Vous pouvez demander l&apos;accès, la rectification ou la suppression de vos données en écrivant à {r.email}. Vous pouvez aussi saisir la CDP.</p>
          <h2>Cookies</h2>
          <p>Vous pouvez changer d&apos;avis à tout moment : <ChoixCookies /></p>
        </div>
      </main>
    </>
  )
}
