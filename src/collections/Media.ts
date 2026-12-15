import type { CollectionConfig } from 'payload'
import { connecte, public_ } from './acces'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Image', plural: 'Images' },
  admin: { group: 'Contenus' },
  access: { read: public_, create: connecte, update: connecte, delete: connecte },
  upload: {
    mimeTypes: ['image/*'],
    formatOptions: { format: 'webp', options: { quality: 80 } },
    imageSizes: [
      { name: 'mobile', width: 640, formatOptions: { format: 'webp' } },
      { name: 'ordinateur', width: 1280, formatOptions: { format: 'webp' } },
    ],
  },
  fields: [{ name: 'alt', type: 'text', label: 'Texte alternatif (description de l\'image)', required: true }],
}
