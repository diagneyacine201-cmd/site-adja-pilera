import type { CollectionConfig } from 'payload'
import { connecte } from './acces'

export const STATUTS = [
  { label: 'En attente de paiement', value: 'attente' },
  { label: 'Confirmée', value: 'confirmee' },
  { label: 'Expirée', value: 'expiree' },
  { label: 'Annulée', value: 'annulee' },
  { label: 'Réalisée', value: 'realisee' },
] as const

export const Reservations: CollectionConfig = {
  slug: 'reservations',
  labels: { singular: 'Réservation', plural: 'Réservations' },
  admin: {
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'date', 'heure', 'prestation', 'boutique', 'prenom', 'statut'],
    group: 'Réservations',
    listSearchableFields: ['reference', 'nom', 'prenom', 'email', 'telephone'],
  },
  defaultSort: '-date',
  // Créées uniquement par le serveur (parcours de réservation), jamais par l'API publique
  access: { read: connecte, create: connecte, update: connecte, delete: ({ req }) => req.user?.role === 'admin' },
  fields: [
    { name: 'reference', type: 'text', required: true, unique: true, index: true, admin: { readOnly: true } },
    { name: 'statut', type: 'select', required: true, defaultValue: 'attente', options: [...STATUTS], admin: { position: 'sidebar' } },
    { type: 'row', fields: [
      { name: 'prestation', type: 'relationship', relationTo: 'prestations', required: true },
      { name: 'boutique', type: 'relationship', relationTo: 'boutiques', required: true },
    ] },
    { type: 'row', fields: [
      { name: 'date', type: 'text', required: true, index: true, admin: { description: 'AAAA-MM-JJ' } },
      { name: 'heure', type: 'text', required: true, admin: { description: 'HH:MM' } },
      { name: 'dureeMin', type: 'number', required: true },
    ] },
    { type: 'row', fields: [{ name: 'nom', type: 'text', required: true }, { name: 'prenom', type: 'text', required: true }] },
    { type: 'row', fields: [{ name: 'telephone', type: 'text', required: true }, { name: 'email', type: 'email', required: true }] },
    { type: 'collapsible', label: 'Paiement', fields: [
      { type: 'row', fields: [
        { name: 'moyenPaiement', type: 'select', options: [{ label: 'Wave', value: 'wave' }, { label: 'Carte bancaire', value: 'carte' }] },
        { name: 'montantTotal', type: 'number', label: 'Total (FCFA)' },
        { name: 'acompte', type: 'number', label: 'Acompte payé en ligne (FCFA)' },
      ] },
      { name: 'transaction', type: 'text', label: 'Référence du prestataire de paiement', admin: { readOnly: true } },
      { name: 'jeton', type: 'text', index: true, admin: { hidden: true } },
      { name: 'expireLe', type: 'date', label: 'Créneau bloqué jusqu\'à', admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
    ] },
  ],
}
