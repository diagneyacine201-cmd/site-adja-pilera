export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']

export function fmtPrix(p?: number | null): string {
  if (p == null) return '[PRIX] FCFA'
  return p.toLocaleString('fr-FR').replace(/ | /g, ' ') + ' FCFA'
}

export function fmtDuree(min: number): string {
  const h = Math.floor(min / 60)
  const m = min % 60
  if (!h) return m + ' min'
  return h + 'h' + (m ? String(m).padStart(2, '0') : '')
}

/** "2026-12-16" → "16 décembre 2026" */
export function dateLisible(iso: string): string {
  const [a, m, j] = iso.split('-')
  return Number(j) + ' ' + MOIS[Number(m) - 1] + ' ' + a
}

export const hhmm = (min: number) => String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0')
export const minutes = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5))

export function acompte(prix: number | null | undefined, pourcent: number): number | null {
  if (prix == null) return null
  return Math.round((prix * pourcent) / 100 / 100) * 100
}
