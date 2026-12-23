import Link from 'next/link'

/** Bloc d'accueil de l'administration : raccourcis vers les actions les plus courantes */
const raccourcis = [
  { href: '/admin/globals/reglages', titre: 'Photos et textes du site', texte: 'Photo de l’accueil, portrait, biographie, contacts' },
  { href: '/admin/collections/reservations', titre: 'Réservations', texte: 'Voir et suivre les rendez-vous' },
  { href: '/admin/collections/prestations', titre: 'Prestations et tarifs', texte: 'Prix, durées, soins proposés' },
  { href: '/admin/collections/boutiques', titre: 'Boutiques', texte: 'Adresses, horaires, photos' },
  { href: '/admin/collections/indisponibilites', titre: 'Indisponibilités', texte: 'Congés, jours fériés, absences' },
  { href: '/admin/collections/media', titre: 'Images', texte: 'Toutes les photos envoyées' },
]

export function Bienvenue() {
  return (
    <section style={{ marginBottom: 32 }}>
      <h2 style={{ fontFamily: 'var(--police-serif), Georgia, serif', fontSize: 34, fontWeight: 500, margin: '0 0 6px' }}>Bienvenue</h2>
      <p style={{ color: '#6B6168', margin: '0 0 20px' }}>Que souhaitez-vous modifier aujourd’hui ? Les changements apparaissent sur le site en moins d’une minute.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 14 }}>
        {raccourcis.map((r) => (
          <Link key={r.href} href={r.href} style={{ display: 'block', padding: '18px 20px', background: '#fff', border: '1px solid #E6DDD3', borderRadius: 10, textDecoration: 'none', color: '#221A20' }}>
            <strong style={{ display: 'block', fontFamily: 'var(--police-serif), Georgia, serif', fontSize: 21, fontWeight: 500, color: '#5E3A55' }}>{r.titre}</strong>
            <span style={{ display: 'block', fontSize: 13, color: '#6B6168', marginTop: 4 }}>{r.texte}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
