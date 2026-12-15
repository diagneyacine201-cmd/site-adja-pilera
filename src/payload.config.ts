import { sqliteAdapter } from '@payloadcms/db-sqlite'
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

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' — Administration Adja Pilera' },
  },
  i18n: { supportedLanguages: { fr }, fallbackLanguage: 'fr' },
  collections: [Reservations, Prestations, Boutiques, Indisponibilites, Messages, Temoignages, Episodes, Actualites, Media, Users],
  globals: [Reglages],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: sqliteAdapter({ client: { url: process.env.DATABASE_URI || 'file:./payload.db' } }),
  sharp,
})
