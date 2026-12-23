import type { CollectionConfig } from 'payload'
import { connecte, public_ } from './acces'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Image', plural: 'Images' },
  admin: {
    group: 'Site',
    defaultColumns: ['filename', 'alt', 'updatedAt'],
    description: 'Toutes les photos du site. Formats acceptés : JPG, PNG, WebP. Elles sont automatiquement allégées pour un chargement rapide.',
  },
  access: { read: public_, create: connecte, update: connecte, delete: connecte },
  upload: {
    mimeTypes: ['image/*'],
    adminThumbnail: 'mobile',
    focalPoint: true, // choisir le point important de la photo (le visage) pour les recadrages
    crop: true,
    formatOptions: { format: 'webp', options: { quality: 82 } },
    imageSizes: [
      { name: 'mobile', width: 640, formatOptions: { format: 'webp' } },
      { name: 'ordinateur', width: 1280, formatOptions: { format: 'webp' } },
    ],
  },
  fields: [{
    name: 'alt', type: 'text', label: 'Description de l\'image', required: true,
    admin: { description: 'Une courte phrase qui décrit la photo (ex. : « Madame Touré dans sa boutique de Sicap »). Elle est lue aux personnes malvoyantes et aide Google.' },
  }],
}
