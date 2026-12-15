'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { actionCreneaux, actionJours, actionReserver } from '@/app/(frontend)/actions'
import { acompte, dateLisible, fmtDuree, fmtPrix, hhmm, minutes, MOIS } from '@/lib/format'
import { suivre } from './BandeauCookies'

type Presta = { id: string; nom: string; groupe: string; dureeMin: number; prix: number | null }
type Boutique = { id: string; nom: string; horaires: string }
type Props = { prestations: Presta[]; boutiques: Boutique[]; acomptePourcent: number; blocageMinutes: number; reservableMois: number; initiale?: string }

const LIBELLES = ['Prestation', 'Boutique et créneau', 'Paiement', 'Confirmation']
const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

export function ParcoursReservation({ prestations, boutiques, acomptePourcent, blocageMinutes, reservableMois, initiale }: Props) {
  const auj = new Date()
  const [etape, setEtape] = useState(1)
  const [presta, setPresta] = useState<string | null>(initiale && prestations.some((p) => p.id === initiale) ? initiale : null)
  const [shop, setShop] = useState<string | null>(null)
  const [mois, setMois] = useState({ a: auj.getFullYear(), m: auj.getMonth() })
  const [jours, setJours] = useState<{ date: string; libre: boolean }[] | null>(null)
  const [date, setDate] = useState<string | null>(null)
  const [creneaux, setCreneaux] = useState<{ heure: string; libre: boolean }[] | null>(null)
  const [heure, setHeure] = useState<string | null>(null)
  const [coord, setCoord] = useState({ nom: '', prenom: '', telephone: '', email: '', conditions: false })
  const [moyen, setMoyen] = useState<'wave' | 'carte'>('wave')
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const panneau = useRef<HTMLDivElement>(null)

  const p = prestations.find((x) => x.id === presta) || null
  const b = boutiques.find((x) => x.id === shop) || null

  // Disponibilités du mois : recalculées par le serveur
  useEffect(() => {
    if (etape !== 2 || !presta) return
    let actif = true
    setJours(null)
    const cibles = shop ? [shop] : boutiques.map((x) => x.id)
    Promise.all(cibles.map((s) => actionJours(presta, s, mois.a, mois.m))).then((listes) => {
      if (!actif) return
      setJours(listes[0].map((j, i) => ({ date: j.date, libre: listes.some((l) => l[i].libre) })))
    })
    return () => { actif = false }
  }, [etape, presta, shop, mois, boutiques])

  useEffect(() => {
    if (!presta || !shop || !date) { setCreneaux(null); return }
    let actif = true
    setCreneaux(null)
    actionCreneaux(presta, shop, date).then((c) => actif && setCreneaux(c))
    return () => { actif = false }
  }, [presta, shop, date])

  const peutContinuer = etape === 1 ? !!presta : etape === 2 ? !!(shop && date && heure) :
    !!(coord.nom.trim() && coord.prenom.trim() && coord.telephone.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(coord.email.trim()) && coord.conditions)

  const changerEtape = (n: number) => { setErreur(''); setEtape(n); window.scrollTo({ top: 0 }); setTimeout(() => panneau.current?.focus(), 0) }

  async function suivant() {
    if (!peutContinuer) {
      setErreur(etape === 1 ? 'Choisissez une prestation.' : etape === 2 ? 'Choisissez une boutique, une date et une heure.' : 'Remplissez vos coordonnées (e-mail valide) et acceptez les conditions.')
      return
    }
    if (etape < 3) return changerEtape(etape + 1)
    setEnvoi(true); setErreur('')
    const rep = await actionReserver({ prestation: presta!, boutique: shop!, date: date!, heure: heure!, ...coord, moyen })
    if (rep.ok) { suivre('debut_paiement', { prestation: p?.nom }); window.location.href = rep.url }
    else { setErreur(rep.erreur); setEnvoi(false) }
  }

  // Calendrier
  const premier = new Date(mois.a, mois.m, 1)
  const decalage = (premier.getDay() + 6) % 7
  const precPossible = premier > new Date(auj.getFullYear(), auj.getMonth(), 1)
  const suivPossible = new Date(mois.a, mois.m + 1, 1) < new Date(auj.getFullYear(), auj.getMonth() + reservableMois + 1, 1)
  const changerMois = (d: number) => { const n = new Date(mois.a, mois.m + d, 1); setMois({ a: n.getFullYear(), m: n.getMonth() }) }
  const a = acompte(p?.prix, acomptePourcent)

  const groupes = [
    { titre: 'Coaching', items: prestations.filter((x) => x.groupe !== 'soin') },
    { titre: "Soins spécifiques · L'Héritage PILERA", items: prestations.filter((x) => x.groupe === 'soin') },
  ].filter((g) => g.items.length)

  return (
    <>
      <ol className="etapes" aria-label="Étapes de la réservation">
        {LIBELLES.map((l, i) => (
          <li key={l} aria-current={i + 1 === etape ? 'step' : undefined} className={i + 1 < etape ? 'faite' : undefined}><b>{i + 1}</b><span>{l}</span></li>
        ))}
      </ol>

      <div className="resa-grille">
        <div className={'resa-panneau' + (envoi ? ' chargement' : '')} ref={panneau} tabIndex={-1}>
          {etape === 1 && (
            <>
              <h2>1. Choisissez votre prestation</h2>
              {groupes.map((g) => (
                <fieldset className="groupe" key={g.titre}>
                  <legend className="surtitre">{g.titre}</legend>
                  {g.items.map((x) => (
                    <button type="button" key={x.id} className="choix" aria-pressed={presta === x.id} onClick={() => { setPresta(x.id); setHeure(null) }}>
                      <span><span className="nom">{x.nom}</span><span className="sous">Durée {fmtDuree(x.dureeMin)}</span></span>
                      <span className="prix">{fmtPrix(x.prix)}</span>
                    </button>
                  ))}
                </fieldset>
              ))}
            </>
          )}

          {etape === 2 && (
            <>
              <h2>2. Boutique et créneau</h2>
              <fieldset className="groupe">
                <legend style={{ fontWeight: 600 }}>Dans quelle boutique ?</legend>
                <div className="grille-shops">
                  {boutiques.map((x) => (
                    <button type="button" key={x.id} className="choix" aria-pressed={shop === x.id} onClick={() => { setShop(x.id); setHeure(null) }}>
                      <span className="nom" style={{ fontSize: 16 }}>{x.nom}</span><span className="sous" style={{ fontSize: 13 }}>{x.horaires}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="cal-entete">
                <span className="mois" id="mois-titre">{MOIS[mois.m]} {mois.a}</span>
                <div className="cal-nav">
                  <button type="button" aria-label="Mois précédent" disabled={!precPossible} onClick={() => changerMois(-1)}>←</button>
                  <button type="button" aria-label="Mois suivant" disabled={!suivPossible} onClick={() => changerMois(1)}>→</button>
                </div>
              </div>
              <p className="muted" style={{ fontSize: 13, marginTop: -12 }}>{jours ? 'Barré = indisponible' : 'Chargement des disponibilités…'}</p>
              <div className="calendrier" role="group" aria-labelledby="mois-titre" aria-busy={!jours}>
                {JOURS.map((j) => <span className="jsem" aria-hidden="true" key={j}>{j}</span>)}
                {Array.from({ length: decalage }, (_, k) => <span key={'v' + k} />)}
                {(jours || Array.from({ length: new Date(mois.a, mois.m + 1, 0).getDate() }, (_, k) => ({ date: `${mois.a}-${String(mois.m + 1).padStart(2, '0')}-${String(k + 1).padStart(2, '0')}`, libre: false }))).map((j) => {
                  const n = Number(j.date.slice(8))
                  return (
                    <button type="button" key={j.date} disabled={!j.libre} aria-pressed={date === j.date}
                      aria-label={`${n} ${MOIS[mois.m]}${j.libre ? '' : ', indisponible'}`} onClick={() => { setDate(j.date); setHeure(null) }}>{n}</button>
                  )
                })}
              </div>

              {date && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <span style={{ fontWeight: 600 }}>Créneaux du {dateLisible(date)} · {b ? b.nom : 'boutique à choisir'}</span>
                  {!b ? <p className="muted">Choisissez d&apos;abord une boutique.</p>
                    : !creneaux ? <p className="muted">Chargement…</p>
                    : !creneaux.some((c) => c.libre) ? <p className="muted">Plus aucun créneau ce jour-là dans cette boutique. Choisissez une autre date.</p> : null}
                  <div className="creneaux">
                    {(creneaux || []).map((c) => (
                      <button type="button" key={c.heure} disabled={!c.libre} aria-pressed={heure === c.heure} aria-label={c.libre ? c.heure : c.heure + ', déjà pris'} onClick={() => setHeure(c.heure)}>{c.heure}</button>
                    ))}
                  </div>
                  <span className="muted" style={{ fontSize: 13 }}>
                    {heure && p ? `Durée du soin : ${fmtDuree(p.dureeMin)} · fin prévue vers ${hhmm(minutes(heure) + p.dureeMin).replace(':', 'h')}.` : 'Choisissez une heure de début.'}
                  </span>
                </div>
              )}
            </>
          )}

          {etape === 3 && (
            <>
              <h2>3. Vos coordonnées et le paiement</h2>
              <div className="grille-2">
                {([['nom', 'Nom', 'text', 'family-name'], ['prenom', 'Prénom', 'text', 'given-name'], ['telephone', 'Téléphone (WhatsApp)', 'tel', 'tel'], ['email', 'E-mail', 'email', 'email']] as const).map(([n, l, t, ac]) => (
                  <label className="champ" key={n} style={{ textTransform: 'none', fontSize: 14, fontWeight: 500 }}>{l}
                    <input type={t} name={n} autoComplete={ac} required value={coord[n]} onChange={(e) => setCoord({ ...coord, [n]: e.target.value })} />
                  </label>
                ))}
              </div>
              <fieldset className="groupe">
                <legend style={{ fontWeight: 600 }}>Moyen de paiement</legend>
                <div className="paiements">
                  <button type="button" className="choix" aria-pressed={moyen === 'wave'} onClick={() => setMoyen('wave')}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M2 12c2.5-4 5-4 7.5 0s5 4 7.5 0 3.5-3 5-1" /></svg>Wave
                  </button>
                  <button type="button" className="choix" aria-pressed={moyen === 'carte'} onClick={() => setMoyen('carte')}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>Carte bancaire
                  </button>
                </div>
              </fieldset>
              <div className="montants">
                <div><span>Acompte à payer maintenant ({acomptePourcent} %)</span><span className="fort">{a == null ? '[ACOMPTE] FCFA' : fmtPrix(a)}</span></div>
                <div className="muted"><span>Reste à régler en boutique</span><span>{a == null || p?.prix == null ? '[RESTE] FCFA' : fmtPrix(p.prix - a)}</span></div>
              </div>
              <label className="consent">
                <input type="checkbox" checked={coord.conditions} onChange={(e) => setCoord({ ...coord, conditions: e.target.checked })} />
                <span>J&apos;accepte les <Link href="/mentions-legales#conditions" target="_blank">conditions de réservation</Link> et la <Link href="/confidentialite" target="_blank">politique de confidentialité</Link>.</span>
              </label>
              <p className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>Paiement sécurisé sur la page du prestataire : aucune donnée bancaire n&apos;est enregistrée sur ce site. Le créneau est bloqué {blocageMinutes} minutes pendant le paiement.</p>
            </>
          )}

          <div className="resa-actions">
            {etape > 1 ? <button type="button" className="btn btn-retour" onClick={() => changerEtape(etape - 1)}>Retour</button>
              : <Link className="btn btn-retour" href="/#prestations">Annuler</Link>}
            <button type="button" className="btn btn-or" aria-disabled={!peutContinuer || envoi} onClick={suivant}>
              {etape === 3 ? (envoi ? 'Redirection…' : "Payer l'acompte") : 'Continuer'}
            </button>
          </div>
          {erreur && <p className="erreur" role="alert">{erreur}</p>}
        </div>

        <aside className="recap" aria-labelledby="recap-titre">
          <h2 id="recap-titre">Récapitulatif</h2>
          <dl>
            <div><dt>Prestation</dt><dd>{p ? `${p.nom} · ${fmtDuree(p.dureeMin)}` : '—'}</dd></div>
            <div><dt>Boutique</dt><dd>{b?.nom ?? '—'}</dd></div>
            <div><dt>Date et heure</dt><dd>{date ? dateLisible(date) + (heure ? ' · ' + heure : '') : '—'}</dd></div>
            <div><dt>Paiement</dt><dd>{etape >= 3 ? (moyen === 'carte' ? 'Carte bancaire' : 'Wave') : '—'}</dd></div>
          </dl>
          <div className="total"><span>Total</span><strong>{p ? fmtPrix(p.prix) : '—'}</strong></div>
          <p>Les créneaux déjà pris et les jours de fermeture ne sont jamais proposés.</p>
        </aside>
      </div>
    </>
  )
}
