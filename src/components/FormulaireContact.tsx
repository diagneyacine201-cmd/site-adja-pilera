'use client'

import Link from 'next/link'
import { useState } from 'react'
import { actionContact } from '@/app/(frontend)/actions'

export function FormulaireContact() {
  const [etat, setEtat] = useState<{ erreur?: string; ok?: string; envoi?: boolean }>({})

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    setEtat({ envoi: true })
    const rep = await actionContact({
      nom: String(f.get('nom')), prenom: String(f.get('prenom')), email: String(f.get('email')),
      objet: String(f.get('objet')), message: String(f.get('message')), consentement: f.get('consentement') === 'on', piege: String(f.get('site_web') || ''),
    })
    if (rep.ok) {
      setEtat({ ok: `Merci ${f.get('prenom')}, votre message a bien été envoyé. Un accusé de réception vous a été adressé par e-mail.` })
      form.reset()
    } else setEtat({ erreur: rep.erreur })
  }

  return (
    <form method="post" className="formulaire" onSubmit={envoyer} noValidate>
      <label className="champ">Nom<input name="nom" type="text" autoComplete="family-name" required /></label>
      <label className="champ">Prénom<input name="prenom" type="text" autoComplete="given-name" required /></label>
      <label className="champ large">E-mail<input name="email" type="email" autoComplete="email" required /></label>
      <label className="champ large">Objet<input name="objet" type="text" required /></label>
      <label className="champ large">Votre message<textarea name="message" rows={5} required placeholder="Décrivez votre demande : ce que vous souhaitez, vos questions…" /></label>
      <label className="pot-de-miel" aria-hidden="true">Ne pas remplir<input name="site_web" type="text" tabIndex={-1} autoComplete="off" /></label>
      <label className="consent"><input type="checkbox" name="consentement" required /> <span>J&apos;accepte que mes données soient utilisées pour répondre à ma demande, selon la <Link href="/confidentialite">politique de confidentialité</Link>.</span></label>
      {etat.erreur && <p className="erreur" role="alert">{etat.erreur}</p>}
      {etat.ok && <p className="message-ok" role="status">{etat.ok}</p>}
      <button type="submit" className="btn btn-or" disabled={etat.envoi}>{etat.envoi ? 'Envoi…' : 'Envoyer le message'}</button>
    </form>
  )
}
