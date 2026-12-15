import type { CollectionConfig } from 'payload'
import { connecte, public_ } from './acces'

export const Boutiques: CollectionConfig = {
  slug: 'boutiques',
  labels: { singular: 'Boutique', plural: 'Boutiques' },
  admin: { useAsTitle: 'nom', group: 'Réservations' },
  defaultSort: 'ordre',
  access: { read: public_, create: connecte, update: connecte, delete: connecte },
  fields: [
    { type: 'row', fields: [{ name: 'nom', type: 'text', required: true }, { name: 'zone', type: 'text', required: true }] },
    { name: 'adresse', type: 'text', required: true },
    { type: 'row', fields: [
      { name: 'horaires', type: 'text', label: 'Horaires affichés', required: true },
      { name: 'ouverture', type: 'number', label: 'Heure d\'ouverture', required: true, min: 0, max: 23 },
      { name: 'fermeture', type: 'number', label: 'Heure de fermeture', required: true, min: 1, max: 24 },
    ] },
    { type: 'row', fields: [{ name: 'telephone', type: 'text' }, { name: 'lienCarte', type: 'text', label: 'Lien Google Maps' }] },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'ordre', type: 'number', defaultValue: 0 },
  ],
}
