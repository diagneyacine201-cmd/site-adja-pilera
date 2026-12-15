import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { notFound } from 'next/navigation'
import { EnteteSimple, Pied } from '@/components/Pied'
import { altImage, getReglages, urlImage } from '@/lib/donnees'
import { getPayloadClient } from '@/lib/payload'

export const revalidate = 60
type Props = { params: Promise<{ slug: string }> }

async function article(slug: string) {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'actualites', depth: 1, limit: 1, where: { and: [{ slug: { equals: slug } }, { publie: { equals: true } }] } })
  return docs[0]
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await article((await params).slug)
  if (!a) return {}
  const img = urlImage(a.visuel)
  return { title: a.titre, description: a.resume ?? undefined, openGraph: { title: a.titre, description: a.resume ?? undefined, images: img ? [img] : undefined } }
}

export default async function Page({ params }: Props) {
  const [a, r] = await Promise.all([article((await params).slug), getReglages()])
  if (!a) notFound()
  const img = urlImage(a.visuel)
  return (
    <>
      <EnteteSimple prenom={r.prenom} nom={r.nomFamille} />
      <main id="contenu" className="article">
        <span className="actu-meta">{new Date(a.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}{a.categorie ? ' · ' + a.categorie : ''}</span>
        <h1>{a.titre}</h1>
        {img && <img src={img} alt={altImage(a.visuel)} style={{ borderRadius: 16 }} />}
        {a.contenu && <div className="contenu"><RichText data={a.contenu} /></div>}
      </main>
      <Pied nom={`${r.prenom} ${r.nomFamille}`} heritageUrl={r.heritageUrl || '#'} accueil="/" />
    </>
  )
}
