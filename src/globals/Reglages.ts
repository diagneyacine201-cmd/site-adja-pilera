import type { GlobalConfig } from 'payload'

const aide = (description: string) => ({ admin: { description } })

export const Reglages: GlobalConfig = {
  slug: 'reglages',
  label: 'Photos et textes du site',
  admin: { group: 'Site', description: 'Tout ce qui s’affiche sur la page d’accueil. Pensez à cliquer sur « Enregistrer » en haut à droite.' },
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  fields: [
    { type: 'tabs', tabs: [
      { label: 'Haut de page', description: 'Le grand bandeau tout en haut de l’accueil.', fields: [
        { name: 'photoAccueil', type: 'upload', relationTo: 'media', label: 'Photo du haut de l’accueil',
          ...aide('Idéalement une photo verticale de Madame Touré, sur fond uni ou détourée.') },
        { type: 'row', fields: [
          { name: 'prenom', type: 'text', label: 'Prénom affiché', required: true, defaultValue: 'Adja' },
          { name: 'nomFamille', type: 'text', label: 'Nom affiché', required: true, defaultValue: 'Pilera' },
        ] },
        { type: 'row', fields: [
          { name: 'titrePro', type: 'text', label: 'Titre professionnel', defaultValue: '[Titre professionnel]', ...aide('Ex. : Skin Expert') },
          { name: 'ville', type: 'text', label: 'Ville', defaultValue: 'Dakar' },
        ] },
        { name: 'accroche', type: 'text', label: 'Phrase d’accroche', defaultValue: 'Coaching bien-être, skin coaching & personal branding' },
      ] },
      { label: 'À propos', fields: [
        { name: 'titreApropos', type: 'text', label: 'Titre de la section', defaultValue: "Révéler la femme que vous êtes, de l'intérieur à l'image" },
        { name: 'portrait', type: 'upload', relationTo: 'media', label: 'Portrait', ...aide('Photo affichée à côté de la biographie.') },
        { name: 'biographie', type: 'array', label: 'Biographie', labels: { singular: 'Paragraphe', plural: 'Paragraphes' },
          fields: [{ name: 'texte', type: 'textarea', label: 'Paragraphe', required: true }] },
        { name: 'diplomes', type: 'array', label: 'Diplômes et certifications', labels: { singular: 'Diplôme', plural: 'Diplômes' },
          fields: [{ name: 'intitule', type: 'text', label: 'Intitulé', required: true }] },
      ] },
      { label: 'Textes des sections', description: 'Les petits textes sous les titres de la page d’accueil.', fields: [
        { name: 'textePrestations', type: 'text', label: 'Sous le titre « Prestations & tarifs »', defaultValue: 'Paiement en ligne à la réservation, par carte bancaire ou Wave.' },
        { type: 'row', fields: [
          { name: 'heritageTitre', type: 'text', label: 'Encadré « L’Héritage PILERA » : titre', defaultValue: "L'Héritage PILERA" },
          { name: 'heritageTexte', type: 'text', label: 'Encadré : texte', defaultValue: 'Les soins signature à découvrir chez Nature Beauty Spa' },
        ] },
        { name: 'titreTemoignages', type: 'text', label: 'Titre des témoignages', defaultValue: 'Elles témoignent' },
        { name: 'texteReserver', type: 'text', label: 'Sous le titre « Réserver en 3 étapes »', defaultValue: 'Les dates indisponibles sont bloquées automatiquement. Aucun paiement après la séance.' },
        { name: 'etapes', type: 'array', label: 'Les 3 étapes de réservation', labels: { singular: 'Étape', plural: 'Étapes' }, maxRows: 3,
          defaultValue: [
            { titre: 'Choisir la prestation', texte: 'Coaching bien-être, skin coaching ou soin signature.' },
            { titre: 'Choisir le créneau', texte: 'Dans la boutique de votre choix, selon les disponibilités de Madame Touré.' },
            { titre: 'Payer directement', texte: 'Par carte bancaire ou Wave, puis confirmation par e-mail.' },
          ],
          fields: [{ type: 'row', fields: [
            { name: 'titre', type: 'text', label: 'Titre', required: true },
            { name: 'texte', type: 'text', label: 'Texte', required: true },
          ] }] },
        { name: 'texteContact', type: 'textarea', label: 'Texte de la section « Me contacter »',
          defaultValue: 'Une question, une demande particulière ? Remplissez le formulaire : votre message arrive directement sur l’e-mail professionnel de Madame Touré.' },
      ] },
      { label: 'Expertises', fields: [
        { name: 'expertises', type: 'array', label: 'Expertises', labels: { singular: 'Expertise', plural: 'Expertises' }, fields: [
          { name: 'titre', type: 'text', label: 'Titre', required: true },
          { name: 'themes', type: 'array', label: 'Thèmes', labels: { singular: 'Thème', plural: 'Thèmes' },
            fields: [{ name: 'libelle', type: 'text', label: 'Thème', required: true }] },
        ] },
        { name: 'logosReferences', type: 'array', label: 'Logos des références', labels: { singular: 'Logo', plural: 'Logos' },
          ...aide('Uniquement avec l’autorisation écrite des marques concernées.'), fields: [
            { name: 'logo', type: 'upload', relationTo: 'media', label: 'Logo', required: true },
            { name: 'nom', type: 'text', label: 'Nom de la marque', required: true },
          ] },
      ] },
      { label: 'Contact et réseaux', fields: [
        { type: 'row', fields: [
          { name: 'email', type: 'email', label: 'E-mail professionnel', defaultValue: 'contact@exemple.sn', ...aide('Reçoit les messages et les nouvelles réservations.') },
          { name: 'telephone', type: 'text', label: 'Téléphone', defaultValue: '+221 [numéro]' },
        ] },
        { type: 'row', fields: [
          { name: 'whatsapp', type: 'text', label: 'WhatsApp', ...aide('Format international sans + ni espaces : 221771234567') },
          { name: 'instagram', type: 'text', label: 'Instagram', defaultValue: '@[compte]' },
        ] },
        { name: 'youtube', type: 'text', label: 'Lien de la chaîne YouTube', defaultValue: 'https://www.youtube.com/' },
        { name: 'textePodcast', type: 'textarea', label: 'Texte de la section Podcast', defaultValue: '[Une phrase sur le podcast : les thèmes abordés et pour qui.]' },
        { name: 'heritageUrl', type: 'text', label: 'Lien « L’Héritage PILERA »', defaultValue: 'https://naturebeautyspa.com/services' },
      ] },
      { label: 'Règles de réservation', fields: [
        { type: 'row', fields: [
          { name: 'acomptePourcent', type: 'number', label: 'Acompte payé en ligne (%)', defaultValue: 30, min: 0, max: 100 },
          { name: 'delaiMinHeures', type: 'number', label: 'Délai minimum avant une séance (heures)', defaultValue: 24, min: 0 },
          { name: 'blocageMinutes', type: 'number', label: 'Blocage du créneau pendant le paiement (minutes)', defaultValue: 15, min: 5 },
        ] },
        { type: 'row', fields: [
          { name: 'seancesMaxParJour', type: 'number', label: 'Séances maximum par jour (0 = sans limite)', defaultValue: 0, min: 0 },
          { name: 'reservableMois', type: 'number', label: 'Réservable jusqu\'à (mois à l\'avance)', defaultValue: 3, min: 1 },
        ] },
        { name: 'joursFermes', type: 'select', hasMany: true, label: 'Jours fermés chaque semaine', defaultValue: ['0'],
          options: [
            { label: 'Lundi', value: '1' }, { label: 'Mardi', value: '2' }, { label: 'Mercredi', value: '3' },
            { label: 'Jeudi', value: '4' }, { label: 'Vendredi', value: '5' }, { label: 'Samedi', value: '6' }, { label: 'Dimanche', value: '0' },
          ] },
        { name: 'conditionsAnnulation', type: 'textarea', label: 'Conditions d’annulation', defaultValue: 'Contactez-nous au moins [XX h] avant le rendez-vous.' },
      ] },
    ] },
  ],
}
