import { withPayload } from '@payloadcms/next/withPayload'

/** En-têtes de sécurité envoyés avec chaque page */
const securite = [
  // Interdit d'afficher le site dans le cadre d'un autre site (piège au clic)
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  // Le navigateur ne devine pas le type des fichiers
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Les autres sites ne voient pas l'adresse complète des pages (liens secrets de confirmation)
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Le site n'utilise ni caméra, ni micro, ni position
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Ne pas annoncer les outils utilisés (Next.js, Payload)
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: securite }]
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
