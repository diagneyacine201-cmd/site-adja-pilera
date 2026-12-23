import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { fr } from '@payloadcms/translations/languages/fr'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Boutiques } from './collections/Boutiques'
import { Actualites, Episodes, Messages, Temoignages } from './collections/Contenus'
import { Indisponibilites } from './collections/Indisponibilites'
import { Media } from './collections/Media'
import { Prestations } from './collections/Prestations'
import { Reservations } from './collections/Reservations'
import { Users } from './collections/Users'
import { Reglages } from './globals/Reglages'
import { adaptateurBrevo } from './lib/brevo'
import { SITE_URL } from './lib/site'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Seuls ces sites peuvent agir sur l'administration avec la session de l'utilisatrice (protection CSRF)
const originesAutorisees = [
  SITE_URL,
  process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
  process.env.VERCEL_BRANCH_URL && `https://${process.env.VERCEL_BRANCH_URL}`,
  !process.env.VERCEL && 'http://localhost:3000',
].filter((o): o is string => Boolean(o))

export default buildConfig({
  csrf: originesAutorisees,
  cors: originesAutorisees,
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' — Administration Adja Pilera' },
    // Thème clair aux couleurs du site (voir app/(payload)/admin-theme.css)
    theme: 'light',
    components: {
      graphics: { Logo: '/components/admin/Marque#Logo', Icon: '/components/admin/Marque#Icone' },
      beforeDashboard: ['/components/admin/Bienvenue#Bienvenue'],
    },
  },
  i18n: { supportedLanguages: { fr }, fallbackLanguage: 'fr' },
  collections: [Reservations, Prestations, Boutiques, Indisponibilites, Messages, Temoignages, Episodes, Actualites, Media, Users],
  globals: [Reglages],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  // En local : SQLite (un simple fichier). En ligne : PostgreSQL (Neon), avec migrations.
  db: ((process.env.DATABASE_URI || process.env.DATABASE_URL) || '').startsWith('postgres')
    ? postgresAdapter({
        pool: { connectionString: (process.env.DATABASE_URI || process.env.DATABASE_URL) },
        migrationDir: path.resolve(dirname, 'migrations'),
        push: false,
      })
    : sqliteAdapter({ client: { url: (process.env.DATABASE_URI || process.env.DATABASE_URL) || 'file:./payload.db' } }),
  // Images : stockées sur Vercel Blob en ligne (le disque de Vercel n'est pas permanent)
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN || '',
    }),
  ],
  // E-mails de l'administration (mot de passe oublié…) envoyés par Brevo
  email: adaptateurBrevo,
  sharp,
})
