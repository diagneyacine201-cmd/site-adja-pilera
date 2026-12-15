import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import React from 'react'
import { BandeauCookies } from '@/components/BandeauCookies'
import './styles.css'

// next/font télécharge les polices au moment de la construction et les sert depuis le site :
// aucun appel à Google Fonts pour les visiteuses.
const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-serif', display: 'swap' })
const sans = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-sans', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Adja Pilera — Coaching bien-être & skin coaching à Dakar', template: '%s — Adja Pilera' },
  description: 'Coaching bien-être, skin coaching et personal branding à Dakar. Réservez et payez votre séance en ligne par carte bancaire ou Wave.',
  openGraph: { type: 'website', locale: 'fr_SN', siteName: 'Adja Pilera' },
  robots: process.env.INDEXER_SITE === 'oui' ? undefined : { index: false, follow: false },
}

export const viewport: Viewport = { themeColor: '#2E1F2B' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <a className="skip" href="#contenu">Aller au contenu</a>
        {children}
        <BandeauCookies />
      </body>
    </html>
  )
}
