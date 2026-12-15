/**
 * Remplit la base avec les contenus de la maquette (à lancer une fois) :
 *   npm run seed
 * Ne touche à rien si des prestations existent déjà.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

const payload = await getPayload({ config })

const deja = await payload.count({ collection: 'prestations' })
if (deja.totalDocs > 0) {
  console.log('La base contient déjà des données : rien à faire.')
  process.exit(0)
}

await payload.updateGlobal({
  slug: 'reglages',
  data: {
    prenom: 'Adja', nomFamille: 'Pilera', titrePro: '[Titre professionnel]', ville: 'Dakar',
    biographie: [
      { texte: '[Biographie : parcours académique et professionnel, ce qui vous a menée au bien-être et au soin de la peau.]' },
      { texte: '[Vision et valeurs : ce que vous apportez à vos clientes.]' },
    ],
    diplomes: [{ intitule: '[Diplôme 1]' }, { intitule: '[Diplôme 2]' }, { intitule: '[Certification]' }],
    expertises: [
      { titre: 'Coaching bien-être', themes: [{ libelle: '[Thème 1]' }, { libelle: '[Thème 2]' }, { libelle: '[Thème 3]' }] },
      { titre: 'Skin coaching', themes: [{ libelle: 'Diagnostic de peau' }, { libelle: 'Routine sur mesure' }, { libelle: 'Suivi' }] },
      { titre: 'Personal branding', themes: [{ libelle: 'Prises de parole' }, { libelle: 'Interventions' }, { libelle: '[Réalisation]' }] },
    ],
  },
})

const prestations = [
  { nom: 'Coaching bien-être', groupe: 'coaching', dureeMin: 60, prix: null },
  { nom: 'Skin coaching', groupe: 'coaching', dureeMin: 60, prix: null },
  { nom: 'La Signature', groupe: 'soin', dureeMin: 90, prix: 70000 },
  { nom: "L'Éclat Suprême", groupe: 'soin', dureeMin: 120, prix: 120000 },
  { nom: "L'Élixir de Jouvence", groupe: 'soin', dureeMin: 105, prix: 90000 },
  { nom: 'Refreshed All', groupe: 'soin', dureeMin: 75, prix: 40000 },
] as const
for (const [i, p] of prestations.entries()) {
  await payload.create({ collection: 'prestations', data: { ...p, prix: p.prix ?? undefined, ordre: i, actif: true } })
}

const boutiques = [
  { nom: 'Sicap Foire', zone: 'Dakar', horaires: '10h – 18h', ouverture: 10, fermeture: 18, q: 'Sicap+Foire+Dakar' },
  { nom: 'Zac Mbao', zone: 'Mbao', horaires: '9h – 18h', ouverture: 9, fermeture: 18, q: 'Zac+Mbao' },
  { nom: 'Keur Massar', zone: 'Keur Massar', horaires: '[Horaires]', ouverture: 10, fermeture: 18, q: 'Keur+Massar' },
]
for (const [i, b] of boutiques.entries()) {
  await payload.create({
    collection: 'boutiques',
    data: { nom: b.nom, zone: b.zone, adresse: `[Adresse], ${b.nom}`, horaires: b.horaires, ouverture: b.ouverture, fermeture: b.fermeture,
      telephone: '+221 [numéro]', lienCarte: `https://maps.google.com/?q=${b.q}`, ordre: i },
  })
}

for (let i = 1; i <= 3; i++) {
  await payload.create({ collection: 'temoignages', data: { texte: `[Témoignage client n°${i}, publié avec son autorisation.]`, auteur: '[Prénom N.] — [Fonction]', publie: true, ordre: i } })
  await payload.create({ collection: 'episodes', data: { numero: i, titre: "[Titre de l'épisode]", duree: '[Durée]', url: 'https://www.youtube.com/' } })
}

await payload.create({ collection: 'indisponibilites', data: { libelle: 'Noël', du: '2026-12-24T00:00:00.000Z', au: '2026-12-25T23:59:59.000Z' } })
await payload.create({ collection: 'indisponibilites', data: { libelle: 'Nouvel An', du: '2026-12-31T00:00:00.000Z', au: '2027-01-02T23:59:59.000Z' } })

console.log('Contenus de la maquette ajoutés.')
process.exit(0)
