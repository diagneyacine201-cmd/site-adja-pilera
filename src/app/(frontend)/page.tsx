import Link from 'next/link'
import { jsonPourScript } from '@/lib/jsonld'
import { Entete } from '@/components/Entete'
import { FormulaireContact } from '@/components/FormulaireContact'
import { Pied } from '@/components/Pied'
import { Temoignages } from '@/components/Temoignages'
import { altImage, getReglages, urlImage } from '@/lib/donnees'
import { fmtDuree, fmtPrix } from '@/lib/format'
import { getPayloadClient } from '@/lib/payload'

export const revalidate = 60 // les changements faits dans l'administration apparaissent en moins d'une minute

const Lecture = ({ taille }: { taille: number }) => (
  <span className="lecture"><svg width={taille} height={taille} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></span>
)
const NouvelOnglet = () => <span className="sr-only"> (nouvel onglet)</span>

export default async function Accueil() {
  const payload = await getPayloadClient()
  const [r, prestations, boutiques, temoignages, episodes, actualites] = await Promise.all([
    getReglages(),
    payload.find({ collection: 'prestations', where: { actif: { equals: true } }, sort: 'ordre', limit: 50, depth: 0 }),
    payload.find({ collection: 'boutiques', sort: 'ordre', limit: 20, depth: 1 }),
    payload.find({ collection: 'temoignages', where: { publie: { equals: true } }, sort: 'ordre', limit: 20, depth: 0 }),
    payload.find({ collection: 'episodes', sort: '-numero', limit: 3, depth: 1 }),
    payload.find({ collection: 'actualites', where: { publie: { equals: true } }, sort: '-date', limit: 3, depth: 1 }),
  ])
  const nom = `${r.prenom} ${r.nomFamille}`
  const [dernier, ...autres] = episodes.docs
  const photo = urlImage(r.photoAccueil)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Person', name: nom, jobTitle: r.titrePro, address: { '@type': 'PostalAddress', addressLocality: r.ville, addressCountry: 'SN' } },
      ...boutiques.docs.map((b) => ({ '@type': 'LocalBusiness', name: `${nom} — ${b.nom}`, telephone: b.telephone, address: { '@type': 'PostalAddress', streetAddress: b.adresse, addressLocality: b.zone, addressCountry: 'SN' } })),
    ],
  }

  const carte = (p: (typeof prestations.docs)[number], copie: boolean) => (
    <div className="carte-presta" key={(copie ? 'c' : '') + p.id} aria-hidden={copie || undefined}>
      <span className="surtitre">{p.groupe === 'soin' ? 'Soin spécifique' : 'Coaching'}</span>
      <h3>{p.nom}</h3>
      <span className="infos">{fmtDuree(p.dureeMin)} · <strong>{fmtPrix(p.prix)}</strong></span>
      <Link href={`/reservation?prestation=${p.id}`} className="btn btn-prune btn-petit" tabIndex={copie ? -1 : undefined}>
        Réserver<span className="sr-only"> {p.nom}</span>
      </Link>
    </div>
  )

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonPourScript(jsonLd) }} />
      <Entete prenom={r.prenom} nom={r.nomFamille} />
      <main id="contenu">
        {/* Accueil */}
        <section className="hero">
          <div className="wrap">
            <h1>{r.prenom} <span>{r.nomFamille}</span></h1>
            <div className="hero-photo photo">
              {photo ? <img src={photo} alt={altImage(r.photoAccueil, nom)} fetchPriority="high" /> : 'Photo détourée de Madame Touré'}
            </div>
            <div className="hero-carte">
              <span className="surtitre">{r.titrePro} · {r.ville}</span>
              <p className="hero-accroche">{r.accroche}</p>
              <div className="boutons">
                <a href="#apropos" className="btn btn-ligne">Découvrir</a>
                <Link href="/reservation" className="btn btn-prune">Réserver une séance</Link>
              </div>
            </div>
          </div>
        </section>

        {/* Prestations */}
        <section id="prestations" className="wrap">
          <div className="centre">
            <h2 className="h2">Prestations &amp; tarifs</h2>
            <p className="muted">Paiement en ligne à la réservation, par carte bancaire ou Wave.</p>
          </div>
          <div className="defileur">
            <div className="rail">
              {prestations.docs.map((p) => carte(p, false))}
              {prestations.docs.map((p) => carte(p, true))}
            </div>
          </div>
          <a className="heritage" href={r.heritageUrl || '#'} target="_blank" rel="noopener">
            <span className="col">
              <span className="surtitre">Collection signature</span>
              <span className="titre">L&apos;Héritage PILERA</span>
              <span className="petit">Les soins signature à découvrir chez Nature Beauty Spa</span>
            </span>
            <span className="btn btn-or">Voir les soins ↗<NouvelOnglet /></span>
          </a>
        </section>

        {/* À propos */}
        <section id="apropos" className="wrap section">
          <h2 className="h2">{r.titreApropos}</h2>
          <div className="apropos-grille">
            <div className="apropos-photo photo">{urlImage(r.portrait) ? <img src={urlImage(r.portrait)!} alt={altImage(r.portrait, nom)} loading="lazy" /> : 'Portrait — à propos'}</div>
            <div className="apropos-texte">
              <p>Bonjour, je suis <strong>{nom}</strong>, {r.titrePro}.</p>
              {(r.biographie || []).map((b, i) => <p key={i}>{b.texte}</p>)}
              {!!r.diplomes?.length && (
                <ul className="puces" aria-label="Diplômes et certifications">{r.diplomes.map((d, i) => <li key={i}>{d.intitule}</li>)}</ul>
              )}
            </div>
          </div>
        </section>

        {/* Podcast */}
        <section id="podcast" className="fond-sombre" style={{ overflow: 'hidden' }}>
          <p className="bandeau lent" aria-hidden="true"><span><span>Podcast · Vidéo · Paroles · </span><span>Podcast · Vidéo · Paroles · </span></span></p>
          <div className="wrap section">
            <div className="pod-entete">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}><span className="surtitre">En vidéo</span><h2 className="h2">Podcast</h2></div>
              <a href={r.youtube || '#'} target="_blank" rel="noopener" className="btn btn-or">La chaîne YouTube ↗<NouvelOnglet /></a>
            </div>
            {dernier && (
              <div className="pod-grille">
                <a className="pod-principal" href={dernier.url} target="_blank" rel="noopener">
                  <span className="vignette"><span className="photo">{urlImage(dernier.miniature) ? <img src={urlImage(dernier.miniature)!} alt="" loading="lazy" /> : 'Vidéo — Madame Touré face caméra'}</span><Lecture taille={34} /></span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span className="pod-meta">Dernier épisode · Ép. {String(dernier.numero).padStart(2, '0')}{dernier.duree ? ' · ' + dernier.duree : ''}</span>
                    <span className="pod-titre">{dernier.titre}</span><span className="sr-only">Regarder sur YouTube (nouvel onglet)</span>
                  </span>
                </a>
                <div className="pod-liste">
                  {autres.map((e) => (
                    <a className="pod-item" key={e.id} href={e.url} target="_blank" rel="noopener">
                      <span className="vignette"><span className="photo" style={{ fontSize: 11 }}>{urlImage(e.miniature, 'mobile') ? <img src={urlImage(e.miniature, 'mobile')!} alt="" loading="lazy" /> : 'Miniature'}</span><Lecture taille={16} /></span>
                      <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <span className="pod-meta">Ép. {String(e.numero).padStart(2, '0')}{e.duree ? ' · ' + e.duree : ''}</span>
                        <span className="pod-titre">{e.titre}</span><span className="sr-only">Regarder sur YouTube (nouvel onglet)</span>
                      </span>
                    </a>
                  ))}
                  <p className="pod-texte">{r.textePodcast}</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Boutiques */}
        <section id="boutiques" className="fond-sable">
          <div className="wrap section">
            <div className="centre">
              <h2 className="h2">Nos boutiques</h2>
              <p className="muted">{boutiques.docs.map((b) => b.nom).join(', ').replace(/, ([^,]*)$/, ' et $1')} : {boutiques.totalDocs} adresses pour vous accueillir.</p>
            </div>
            <div className="grille-boutiques">
              {boutiques.docs.map((b) => (
                <article className="boutique" key={b.id}>
                  <div className="photo">{urlImage(b.photo, 'mobile') ? <img src={urlImage(b.photo, 'mobile')!} alt={altImage(b.photo, 'Boutique ' + b.nom)} loading="lazy" /> : 'Photo de la boutique ' + b.nom}</div>
                  <div className="boutique-corps">
                    <span className="surtitre">Boutique · {b.zone}</span>
                    <h3>{b.nom}</h3>
                    <dl>
                      <div><dt>Adresse</dt> · <dd>{b.adresse}</dd></div>
                      <div><dt>Horaires</dt> · <dd>{b.horaires}</dd></div>
                      {b.telephone && <div><dt>Téléphone</dt> · <dd>{b.telephone}</dd></div>}
                    </dl>
                    {b.lienCarte && <a className="btn btn-or" href={b.lienCarte} target="_blank" rel="noopener">Itinéraire ↗<span className="sr-only"> vers {b.nom} (nouvel onglet)</span></a>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Témoignages */}
        <section id="temoignages" aria-label="Témoignages">
          <div className="wrap section">
            <h2 className="h2">Elles témoignent</h2>
            <Temoignages items={temoignages.docs.map((t) => ({ texte: t.texte, auteur: t.auteur }))} />
          </div>
        </section>

        {/* Expertises */}
        <section id="expertises" className="fond-sombre" style={{ overflow: 'hidden' }}>
          <p className="bandeau" aria-hidden="true"><span><span>Bien-être · Skin · Image · </span><span>Bien-être · Skin · Image · </span></span></p>
          <div className="wrap section">
            <h2 className="exp-titre">Expertises</h2>
            <div className="exp-liste">
              {(r.expertises || []).map((x, i) => (
                <article className="exp" key={i}>
                  <span className="exp-num">{String(i + 1).padStart(2, '0')} ⟶</span>
                  <div className="exp-corps"><h3>{x.titre}</h3><ul className="tags">{(x.themes || []).map((t, k) => <li key={k}>{t.libelle}</li>)}</ul></div>
                </article>
              ))}
            </div>
            {!!r.logosReferences?.length && (
              <div className="references">
                <span className="surtitre">Références</span>
                {r.logosReferences.map((l, i) => <div className="logo-ref" key={i}>{urlImage(l.logo, 'mobile') ? <img src={urlImage(l.logo, 'mobile')!} alt={l.nom} loading="lazy" /> : l.nom}</div>)}
              </div>
            )}
          </div>
        </section>

        {/* Actualités */}
        {!!actualites.docs.length && (
          <section id="actualites" className="wrap section">
            <div className="actu-entete"><h2 className="h2">Actualités</h2></div>
            <div className="grille-3">
              {actualites.docs.map((a) => (
                <Link className="actu" key={a.id} href={`/actualites/${a.slug}`}>
                  <div className="photo">{urlImage(a.visuel, 'mobile') ? <img src={urlImage(a.visuel, 'mobile')!} alt={altImage(a.visuel)} loading="lazy" /> : 'Visuel du post'}</div>
                  <span className="actu-meta">{new Date(a.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}{a.categorie ? ' · ' + a.categorie : ''}</span>
                  <span className="actu-titre">{a.titre}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Réserver en 3 étapes */}
        <section id="reserver" className="wrap section">
          <div className="centre" style={{ marginBottom: 48 }}>
            <h2 className="h2">Réserver en 3 étapes</h2>
            <p className="muted">Les dates indisponibles sont bloquées automatiquement. Aucun paiement après la séance.</p>
          </div>
          <div className="grille-3">
            <div className="etape"><span className="etape-num">01</span><h3>Choisir la prestation</h3><p>Coaching bien-être, skin coaching ou soin signature.</p></div>
            <div className="etape"><span className="etape-num">02</span><h3>Choisir le créneau</h3><p>Dans la boutique de votre choix, selon les disponibilités de Madame Touré.</p></div>
            <div className="etape"><span className="etape-num">03</span><h3>Payer directement</h3><p>Par carte bancaire ou Wave, puis confirmation par e-mail.</p></div>
          </div>
          <div className="boutons" style={{ marginTop: 48 }}>
            <Link href="/reservation" className="btn btn-or">Réserver maintenant</Link>
            <Link href="/ma-reservation" className="btn btn-ligne">Suivre ma réservation</Link>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="fond-sable">
          <div className="wrap section contact-grille">
            <div className="contact-infos">
              <h2 className="h2">Me contacter</h2>
              <p>Une question, une demande particulière ? Remplissez le formulaire : votre message arrive directement sur l&apos;e-mail professionnel de Madame Touré.</p>
              <dl className="coord">
                <div><dt>E-mail professionnel</dt><dd>{r.email}</dd></div>
                <div><dt>Téléphone</dt><dd>{r.telephone}</dd></div>
                <div><dt>Instagram</dt><dd>{r.instagram}</dd></div>
              </dl>
            </div>
            <FormulaireContact />
          </div>
        </section>
      </main>
      <Pied nom={nom} heritageUrl={r.heritageUrl || '#'} />
    </>
  )
}
