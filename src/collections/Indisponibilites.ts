import type { CollectionConfig } from 'payload'
import { connecte } from './acces'

export const Indisponibilites: CollectionConfig = {
  slug: 'indisponibilites',
  labels: { singular: 'Indisponibilité', plural: 'Indisponibilités' },
  admin: {
    useAsTitle: 'libelle', defaultColumns: ['libelle', 'du', 'au', 'boutique'], group: 'Réservations',
    description: 'Jours, périodes (vacances, déplacements) ou heures où aucune réservation n\'est possible.',
  },
  access: { read: connecte, create: connecte, update: connecte, delete: connecte },
  fields: [
    { name: 'libelle', type: 'text', label: 'Motif', required: true },
    { type: 'row', fields: [
      { name: 'du', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' } } },
      { name: 'au', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' } } },
    ] },
    { name: 'boutique', type: 'relationship', relationTo: 'boutiques', admin: { description: 'Vide = toutes les boutiques.' } },
  ],
}
