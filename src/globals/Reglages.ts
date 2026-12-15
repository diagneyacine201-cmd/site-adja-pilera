import type { GlobalConfig } from 'payload'

export const Reglages: GlobalConfig = {
  slug: 'reglages',
  label: 'Réglages du site',
  admin: { group: 'Réglages' },
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  fields: [
    { type: 'tabs', tabs: [
      { label: 'Identité', fields: [
        { type: 'row', fields: [
          { name: 'prenom', type: 'text', label: 'Prénom affiché', required: true, defaultValue: 'Adja' },
          { name: 'nomFamille', type: 'text', label: 'Nom affiché', required: true, defaultValue: 'Pilera' },
        ] },
        { name: 'titrePro', type: 'text', label: 'Titre professionnel', defaultValue: '[Titre professionnel]' },
        { name: 'ville', type: 'text', defaultValue: 'Dakar' },
        { name: 'accroche', type: 'text', defaultValue: 'Coaching bien-être, skin coaching & personal branding' },
        { name: 'photoAccueil', type: 'upload', relationTo: 'media', label: 'Photo détourée de l\'accueil' },
      ] },
      { label: 'À propos', fields: [
        { name: 'titreApropos', type: 'text', defaultValue: "Révéler la femme que vous êtes, de l'intérieur à l'image" },
        { name: 'portrait', type: 'upload', relationTo: 'media' },
        { name: 'biographie', type: 'array', label: 'Paragraphes', fields: [{ name: 'texte', type: 'textarea', required: true }] },
        { name: 'diplomes', type: 'array', label: 'Diplômes et certifications', fields: [{ name: 'intitule', type: 'text', required: true }] },
      ] },
      { label: 'Expertises', fields: [
        { name: 'expertises', type: 'array', fields: [
          { name: 'titre', type: 'text', required: true },
          { name: 'themes', type: 'array', fields: [{ name: 'libelle', type: 'text', required: true }] },
        ] },
        { name: 'logosReferences', type: 'array', label: 'Logos de références (avec autorisation écrite)', fields: [
          { name: 'logo', type: 'upload', relationTo: 'media', required: true },
          { name: 'nom', type: 'text', required: true },
        ] },
      ] },
      { label: 'Contact', fields: [
        { type: 'row', fields: [
          { name: 'email', type: 'email', label: 'E-mail professionnel', defaultValue: 'contact@exemple.sn' },
          { name: 'telephone', type: 'text', defaultValue: '+221 [numéro]' },
        ] },
        { type: 'row', fields: [
          { name: 'whatsapp', type: 'text', label: 'WhatsApp (format 221771234567)' },
          { name: 'instagram', type: 'text', defaultValue: '@[compte]' },
        ] },
        { name: 'youtube', type: 'text', label: 'Chaîne YouTube', defaultValue: 'https://www.youtube.com/' },
        { name: 'textePodcast', type: 'textarea', defaultValue: '[Une phrase sur le podcast : les thèmes abordés et pour qui.]' },
        { name: 'heritageUrl', type: 'text', label: 'Lien L\'Héritage PILERA', defaultValue: 'https://naturebeautyspa.com/services' },
      ] },
      { label: 'Réservation', fields: [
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
        { name: 'conditionsAnnulation', type: 'textarea', defaultValue: 'Contactez-nous au moins [XX h] avant le rendez-vous.' },
      ] },
    ] },
  ],
}
