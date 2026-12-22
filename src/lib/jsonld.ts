/**
 * Transforme des données en JSON sûr à placer dans une balise <script>.
 * Les caractères < > & et les fins de ligne spéciales sont remplacés par leur code \uXXXX :
 * le JSON reste identique pour Google, mais un texte comme « </script> » saisi dans
 * l'administration ne peut plus fermer la balise et injecter du code dans la page.
 */
export function jsonPourScript(donnees: unknown) {
  return JSON.stringify(donnees).replace(/[<>&\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))
}
