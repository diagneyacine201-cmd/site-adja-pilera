/** Logo et icône de l'administration, comme sur le site */
const serif = 'var(--police-serif), Georgia, serif'

export function Logo() {
  return (
    <div style={{ fontFamily: serif, fontSize: 44, lineHeight: 1, color: '#2E1F2B', textAlign: 'center' }}>
      Adja <span style={{ color: '#A88654', fontStyle: 'italic' }}>Pilera</span>
      <div style={{ fontFamily: 'var(--police-sans), sans-serif', fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#6B6168', marginTop: 10 }}>
        Administration
      </div>
    </div>
  )
}

export function Icone() {
  return (
    <span style={{ fontFamily: serif, fontSize: 22, fontWeight: 600, color: '#5E3A55', whiteSpace: 'nowrap', display: 'inline-flex', lineHeight: 1 }}>
      A<span style={{ color: '#A88654' }}>P</span>
    </span>
  )
}
