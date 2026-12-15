import type { CollectionConfig } from 'payload'
import { connecte, public_ } from './acces'

export const Prestations: CollectionConfig = {
  slug: 'prestations',
  labels: { singular: 'Prestation', plural: 'Prestations et tarifs' },
  admin: { useAsTitle: 'nom', defaultColumns: ['nom', 'groupe', 'dureeMin', 'prix', 'actif'], group: 'Réservations' },
  defaultSort: 'ordre',
  access: { read: public_, create: connecte, update: connecte, delete: connecte },
  fields: [
    { name: 'nom', type: 'text', required: true },
    {
      name: 'groupe', type: 'select', required: true, defaultValue: 'coaching',
      options: [{ label: 'Coaching', value: 'coaching' }, { label: "Soin spécifique (L'Héritage PILERA)", value: 'soin' }],
    },
    { name: 'description', type: 'textarea' },
    { type: 'row', fields: [
      { name: 'dureeMin', type: 'number', label: 'Durée (minutes)', required: true, min: 15 },
      { name: 'prix', type: 'number', label: 'Prix (FCFA)', min: 0, admin: { description: 'Laisser vide tant que le prix n\'est pas fixé.' } },
      { name: 'ordre', type: 'number', defaultValue: 0 },
    ] },
    { name: 'actif', type: 'checkbox', defaultValue: true, label: 'Proposée à la réservation' },
  ],
}
