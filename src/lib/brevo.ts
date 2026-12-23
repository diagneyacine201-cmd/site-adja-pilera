import type { EmailAdapter, SendEmailOptions } from 'payload'

/**
 * Envoi d'e-mails par l'API de Brevo (https://www.brevo.com).
 * Variables à renseigner dans Vercel :
 *  - BREVO_API_KEY        : clé API Brevo (Paramètres → SMTP & API → Clés API)
 *  - EMAIL_EXPEDITEUR     : adresse d'envoi, validée dans Brevo (Expéditeurs)
 *  - EMAIL_EXPEDITEUR_NOM : nom affiché (par défaut « Adja Pilera »)
 * Sans clé API, les e-mails sont seulement affichés dans le terminal.
 */

type Adresse = { email: string; name?: string }
export type Courriel = { a: string | Adresse[]; sujet: string; texte: string; html?: string; repondreA?: string }

const nomExpediteur = () => process.env.EMAIL_EXPEDITEUR_NOM || 'Adja Pilera'
const adresseExpediteur = () => process.env.EMAIL_EXPEDITEUR || ''

export const brevoActif = () => Boolean(process.env.BREVO_API_KEY && adresseExpediteur())

const echapper = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Met un texte simple dans une mise en page aux couleurs du site */
export function habiller(texte: string) {
  const corps = echapper(texte).replace(/\n/g, '<br>')
  return `<!DOCTYPE html><html lang="fr"><body style="margin:0;background:#f5efe9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;border-top:4px solid #b8955a">
<tr><td style="padding:28px 32px 8px;font-family:Georgia,'Times New Roman',serif;font-size:24px;letter-spacing:2px;color:#3b2433">ADJA <span style="color:#b8955a">PILERA</span></td></tr>
<tr><td style="padding:12px 32px 32px;font-size:15px;line-height:1.6;color:#3b2433">${corps}</td></tr>
</table></td></tr></table></body></html>`
}

/** Envoie un e-mail. Ne lève jamais d'erreur : un e-mail raté ne doit pas bloquer une réservation. */
export async function envoyerParBrevo(c: Courriel): Promise<boolean> {
  const destinataires = typeof c.a === 'string' ? [{ email: c.a }] : c.a
  if (!brevoActif()) {
    console.log(`\n✉  E-mail (non envoyé : Brevo non configuré)\nÀ : ${destinataires.map((d) => d.email).join(', ')}\nObjet : ${c.sujet}\n${c.texte}\n`)
    return false
  }
  try {
    const rep = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': process.env.BREVO_API_KEY!, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        sender: { name: nomExpediteur(), email: adresseExpediteur() },
        to: destinataires,
        ...(c.repondreA ? { replyTo: { email: c.repondreA } } : {}),
        subject: c.sujet,
        textContent: c.texte,
        htmlContent: c.html ?? habiller(c.texte),
      }),
      signal: AbortSignal.timeout(10000),
    })
    if (!rep.ok) {
      console.error(`Brevo : envoi refusé (${rep.status}) ${(await rep.text()).slice(0, 300)}`)
      return false
    }
    return true
  } catch (e) {
    console.error('Brevo : envoi impossible', (e as Error).message)
    return false
  }
}

/** Convertit les destinataires au format Payload/Nodemailer en adresses Brevo */
function versAdresses(champ: SendEmailOptions['to']): Adresse[] {
  if (!champ) return []
  const liste = Array.isArray(champ) ? champ : [champ]
  return liste.flatMap((x) =>
    typeof x === 'string'
      ? x.split(',').map((s) => s.trim()).filter(Boolean).map((email) => ({ email }))
      : [{ email: x.address, ...(x.name ? { name: x.name } : {}) }],
  )
}

/** Adaptateur pour Payload : e-mails de l'administration (mot de passe oublié…) */
export const adaptateurBrevo: EmailAdapter = () => ({
  name: 'brevo',
  defaultFromAddress: adresseExpediteur() || 'ne-pas-repondre@example.com',
  defaultFromName: nomExpediteur(),
  sendEmail: async (message) => {
    const texte = typeof message.text === 'string' ? message.text : ''
    const html = typeof message.html === 'string' ? message.html : undefined
    return envoyerParBrevo({ a: versAdresses(message.to), sujet: String(message.subject ?? ''), texte: texte || ' ', html })
  },
})
