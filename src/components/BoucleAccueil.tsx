'use client'

import { useEffect, useRef } from 'react'

/**
 * Défilement en boucle : sous le pied de page, on recopie le début de la page (l'accueil
 * et les prestations). Quand cette copie arrive exactement à la place de l'accueil,
 * on revient en haut sans que cela se voie : le défilement continue tout seul sur l'accueil.
 * La copie est cachée aux lecteurs d'écran et ne peut pas être cliquée au clavier.
 */
export function BoucleAccueil() {
  const zone = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const conteneur = zone.current
    const main = document.getElementById('contenu')
    if (!conteneur || !main) return

    // Recopie des 2 premières sections (accueil + prestations), sans les identifiants
    const copies = Array.from(main.children).slice(0, 2).map((el) => {
      const copie = el.cloneNode(true) as HTMLElement
      copie.removeAttribute('id')
      copie.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'))
      return copie
    })
    conteneur.replaceChildren(...copies)

    const debutPage = () => (main.firstElementChild as HTMLElement).getBoundingClientRect().top + window.scrollY
    const debutCopie = () => conteneur.getBoundingClientRect().top + window.scrollY

    let enCours = false
    const auDefilement = () => {
      if (enCours) return
      const ecart = debutCopie() - debutPage()
      if (window.scrollY >= ecart) {
        enCours = true
        window.scrollTo({ top: window.scrollY - ecart, behavior: 'instant' })
        requestAnimationFrame(() => { enCours = false })
      }
    }
    window.addEventListener('scroll', auDefilement, { passive: true })
    return () => {
      window.removeEventListener('scroll', auDefilement)
      conteneur.replaceChildren()
    }
  }, [])

  return <div ref={zone} className="boucle-accueil" aria-hidden="true" inert />
}
