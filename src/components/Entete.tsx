'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { suivre } from './BandeauCookies'

const LIENS = [
  ['#prestations', 'Prestations'], ['#apropos', 'À propos'], ['#podcast', 'Podcast'], ['#boutiques', 'Boutiques'],
  ['#temoignages', 'Témoignages'], ['#expertises', 'Expertises'], ['#actualites', 'Actualités'], ['#contact', 'Contact'],
]

export function Entete({ prenom, nom }: { prenom: string; nom: string }) {
  const [ouvert, setOuvert] = useState(false)
  useEffect(() => {
    const echap = (e: KeyboardEvent) => e.key === 'Escape' && setOuvert(false)
    document.addEventListener('keydown', echap)
    return () => document.removeEventListener('keydown', echap)
  }, [])
  return (
    <header className="entete">
      <div className="wrap">
        <a href="#" className="logo">{prenom} <span>{nom}</span></a>
        <nav id="menu" className={'menu' + (ouvert ? ' ouvert' : '')} aria-label="Menu principal" onClick={(e) => (e.target as HTMLElement).tagName === 'A' && setOuvert(false)}>
          {LIENS.map(([href, l]) => <a key={href} href={href}>{l}</a>)}
        </nav>
        <div className="entete-droite">
          <Link href="/reservation" className="btn btn-or entete-cta" onClick={() => suivre('clic_reserver', { emplacement: 'entete' })}>Réserver</Link>
          <button className="burger" type="button" aria-expanded={ouvert} aria-controls="menu" aria-label={ouvert ? 'Fermer le menu' : 'Ouvrir le menu'} onClick={() => setOuvert(!ouvert)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
          </button>
        </div>
      </div>
    </header>
  )
}
