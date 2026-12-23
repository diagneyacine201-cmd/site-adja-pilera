import 'server-only'
import { envoyerParBrevo } from './brevo'

/** Envoi d'e-mail depuis le site (contact, réservations), via Brevo. Voir src/lib/brevo.ts. */
export async function envoyerEmail({ a, sujet, texte, repondreA }: { a: string; sujet: string; texte: string; repondreA?: string }) {
  return envoyerParBrevo({ a, sujet, texte, repondreA })
}
