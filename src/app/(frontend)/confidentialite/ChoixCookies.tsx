'use client'

export function ChoixCookies() {
  return (
    <button type="button" className="btn btn-ligne btn-petit" onClick={() => { localStorage.removeItem('consentement-cookies'); location.reload() }}>
      Modifier mon choix
    </button>
  )
}
