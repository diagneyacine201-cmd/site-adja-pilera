'use client'

import { useState } from 'react'

/** Carrousel à défilement manuel uniquement, utilisable au clavier */
export function Temoignages({ items }: { items: { texte: string; auteur: string }[] }) {
  const [i, setI] = useState(0)
  if (!items.length) return null
  const aller = (k: number) => setI((k + items.length) % items.length)
  return (
    <>
      <figure className="temoin" aria-live="polite">
        <span className="guillemet" aria-hidden="true">“</span>
        <blockquote>{items[i].texte}</blockquote>
        <figcaption>{items[i].auteur}</figcaption>
      </figure>
      {items.length > 1 && (
        <div className="temoin-nav">
          <button type="button" className="rond" aria-label="Témoignage précédent" onClick={() => aller(i - 1)}>←</button>
          <div className="points">
            {items.map((_, k) => <button key={k} type="button" aria-label={`Témoignage ${k + 1}`} aria-current={k === i} onClick={() => aller(k)} />)}
          </div>
          <button type="button" className="rond plein" aria-label="Témoignage suivant" onClick={() => aller(i + 1)}>→</button>
        </div>
      )}
    </>
  )
}
