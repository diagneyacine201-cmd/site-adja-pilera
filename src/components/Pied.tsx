import Link from 'next/link'

export function Pied({ nom, heritageUrl, accueil = '' }: { nom: string; heritageUrl: string; accueil?: string }) {
  return (
    <footer className="pied">
      <div className="wrap">
        <div className="pied-haut">
          <nav className="pied-liens" aria-label="Liens du pied de page">
            <a href={accueil + '#apropos'}>À propos</a><a href={accueil + '#prestations'}>Prestations</a><a href={accueil + '#podcast'}>Podcast</a>
            <a href={accueil + '#boutiques'}>Boutiques</a><a href={accueil + '#contact'}>Contact</a><Link href="/ma-reservation">Suivre ma réservation</Link>
            <a href={heritageUrl} target="_blank" rel="noopener">Nature Beauty Spa ↗</a>
          </nav>
          <span className="pied-legal">© {new Date().getFullYear()} {nom} · <Link href="/mentions-legales">Mentions légales</Link> · <Link href="/confidentialite">Confidentialité</Link></span>
        </div>
        <p className="pied-nom" aria-hidden="true">{nom}</p>
      </div>
    </footer>
  )
}

export function EnteteSimple({ prenom, nom }: { prenom: string; nom: string }) {
  return (
    <header className="entete-simple">
      <div className="wrap">
        <Link href="/" className="marque">{prenom} <span>{nom}</span></Link>
        <Link href="/" className="retour">← Retour au site</Link>
      </div>
    </header>
  )
}
