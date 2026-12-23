import type { CollectionConfig } from 'payload'
import { admin, connecte } from './acces'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utilisateur', plural: 'Utilisateurs' },
  admin: { useAsTitle: 'email', group: 'Administration' },
  auth: { maxLoginAttempts: 5, lockTime: 15 * 60 * 1000 },
  access: { read: connecte, create: admin, update: connecte, delete: admin },
  hooks: {
    // Le tout premier compte créé est toujours l'administrateur technique
    beforeChange: [async ({ data, operation, req }) => {
      if (operation === 'create') {
        const { totalDocs } = await req.payload.count({ collection: 'users', req })
        if (totalDocs === 0) data.role = 'admin'
      }
      return data
    }],
  },
  fields: [
    { name: 'nom', type: 'text', label: 'Nom' },
    {
      name: 'role', type: 'select', label: 'Rôle', required: true, defaultValue: 'editrice',
      options: [{ label: 'Administrateur technique', value: 'admin' }, { label: 'Éditrice', value: 'editrice' }],
      access: { update: ({ req }) => req.user?.role === 'admin' },
    },
  ],
}
