'use client'

import { useState } from 'react'
import { actionSimulerPaiement } from '../../actions'

export function BoutonsSimulation({ jeton }: { jeton: string }) {
  const [envoi, setEnvoi] = useState(false)
  const aller = async (reussi: boolean) => {
    setEnvoi(true)
    await actionSimulerPaiement(jeton, reussi)
    window.location.href = `/reservation/confirmation?j=${jeton}`
  }
  return (
    <div className="boutons" style={{ justifyContent: 'flex-start' }}>
      <button type="button" className="btn btn-ligne" disabled={envoi} onClick={() => aller(false)}>Abandonner</button>
      <button type="button" className="btn btn-prune" disabled={envoi} onClick={() => aller(true)}>Simuler un paiement réussi</button>
    </div>
  )
}
