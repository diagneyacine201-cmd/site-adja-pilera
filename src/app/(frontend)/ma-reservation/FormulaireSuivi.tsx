'use client'

import { useState } from 'react'
import { actionSuivre } from '../actions'
import { dateLisible } from '@/lib/format'

type Resultat = Exclude<Awaited<ReturnType<typeof actionSuivre>>, { limite: true }>

export function FormulaireSuivi() {
  const [res, setRes] = useState<Resultat | 'vide' | undefined>()
  const [erreur, setErreur] = useState('')
  async function chercher(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const ref = String(f.get('ref') || ''), email = String(f.get('email') || '')
    if (!ref.trim() || !email.trim()) { setErreur('Merci de remplir les deux champs.'); return }
    setErreur('')
    const r = await actionSuivre(ref, email)
    if (r && 'limite' in r) { setRes(undefined); setErreur('Trop de recherches en peu de temps. Merci de patienter quelques minutes.'); return }
    setRes(r ?? 'vide')
  }
  return (
    <form method="post" className="resa-panneau" onSubmit={chercher} noValidate style={{ maxWidth: 560 }}>
      <label className="champ">Référence<input name="ref" type="text" required placeholder="AP-2026-0001" autoCapitalize="characters" /></label>
      <label className="champ">E-mail<input name="email" type="email" autoComplete="email" required /></label>
      <button type="submit" className="btn btn-or" style={{ alignSelf: 'flex-start' }}>Voir le statut</button>
      <div aria-live="polite">
        {erreur && <p className="erreur">{erreur}</p>}
        {res === 'vide' && <p className="muted">Aucune réservation ne correspond à cette référence et cette adresse e-mail.</p>}
        {res && res !== 'vide' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid #EDE6DF', paddingTop: 20 }}>
            <span className={'statut' + (res.confirmee ? ' ok' : '')}>{res.statut}</span>
            <p><strong>{res.prestation}</strong> · {res.boutique}</p>
            <p>{dateLisible(res.date)} à {res.heure}</p>
            <p className="muted">Réf. {res.reference}</p>
          </div>
        )}
      </div>
    </form>
  )
}
