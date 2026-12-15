import 'server-only'

/**
 * Envoi d'e-mail. Pour l'instant les e-mails sont affichés dans le terminal.
 * À brancher sur Brevo (SMTP) avec @payloadcms/email-nodemailer quand le domaine sera prêt.
 */
export async function envoyerEmail({ a, sujet, texte }: { a: string; sujet: string; texte: string }) {
  console.log(`\n✉  E-mail (non envoyé, mode développement)\nÀ : ${a}\nObjet : ${sujet}\n${texte}\n`)
}
