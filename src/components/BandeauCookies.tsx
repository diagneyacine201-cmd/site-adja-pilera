'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

/** Refuser est aussi simple qu'accepter. La mesure d'audience ne se charge qu'après « Accepter ». */
export function BandeauCookies() {
  const [visible, setVisible] = useState(false)
  useEffect(() => { setVisible(!localStorage.getItem('consentement-cookies')) }, [])
  if (!visible) return null
  const choisir = (c: 'oui' | 'non') => {
    localStorage.setItem('consentement-cookies', c)
    setVisible(false)
    // Ici : charger Google Analytics 4 si c === 'oui'
  }
  return (
    <div className="cookies" role="dialog" aria-label="Cookies de mesure d'audience">
      <p>Ce site utilise des cookies de mesure d&apos;audience pour améliorer votre visite, uniquement si vous l&apos;acceptez. <Link href="/confidentialite">En savoir plus</Link></p>
      <div className="boutons">
        <button type="button" className="btn btn-ligne" onClick={() => choisir('non')}>Refuser</button>
        <button type="button" className="btn btn-prune" onClick={() => choisir('oui')}>Accepter</button>
      </div>
    </div>
  )
}

export function suivre(evenement: string, details: Record<string, unknown> = {}) {
  if (typeof window === 'undefined' || localStorage.getItem('consentement-cookies') !== 'oui') return
  const w = window as unknown as { dataLayer?: unknown[] }
  w.dataLayer = w.dataLayer || []
  w.dataLayer.push({ event: evenement, ...details })
}
