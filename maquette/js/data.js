/* =========================================================
   Source unique des contenus modifiables du site.
   Les prix affichés sur l'accueil ET dans la réservation
   viennent d'ici (pas de double saisie).
   Tout ce qui est entre [crochets] est à fournir par Madame Touré.
   ========================================================= */
window.SITE = {
  nom: { prenom: "Adja", nomFamille: "Pilera" }, // ou { prenom: "M.", nomFamille: "Touré" }
  titrePro: "[Titre professionnel]",
  ville: "Dakar",
  email: "contact@[domaine].sn",
  telephone: "+221 [numéro]",
  whatsapp: "221000000000", // numéro au format international, sans + ni espaces
  instagram: "@[compte]",
  youtubeChaine: "https://www.youtube.com/",
  heritageUrl: "https://naturebeautyspa.com/services",

  // Part payée en ligne à la réservation (le reste en boutique). À valider.
  acomptePourcent: 30,
  // Délai minimum avant une séance, en heures. À valider.
  delaiMinHeures: 24,
  // Durée de blocage du créneau pendant le paiement, en minutes.
  blocageMinutes: 15,
  // Jours fermés chaque semaine (0 = dimanche, 1 = lundi…)
  joursFermes: [0],
  // Indisponibilités ponctuelles : "AAAA-MM-JJ" ou périodes { du, au }
  indisponibilites: ["2026-12-24", "2026-12-25", "2026-12-31", { du: "2027-01-01", au: "2027-01-02" }],

  prestations: [
    { id: "coach", groupe: "Coaching", nom: "Coaching bien-être", dureeMin: 60, prix: null, actif: true },
    { id: "skin", groupe: "Coaching", nom: "Skin coaching", dureeMin: 60, prix: null, actif: true },
    { id: "signature", groupe: "Soin spécifique", nom: "La Signature", dureeMin: 90, prix: 70000, actif: true },
    { id: "eclat", groupe: "Soin spécifique", nom: "L'Éclat Suprême", dureeMin: 120, prix: 120000, actif: true },
    { id: "elixir", groupe: "Soin spécifique", nom: "L'Élixir de Jouvence", dureeMin: 105, prix: 90000, actif: true },
    { id: "refresh", groupe: "Soin spécifique", nom: "Refreshed All", dureeMin: 75, prix: 40000, actif: true }
  ],

  boutiques: [
    { id: "sicap", nom: "Sicap Foire", zone: "Dakar", adresse: "[Adresse], Sicap Foire", horaires: "10h – 18h", ouverture: 10, fermeture: 18, telephone: "+221 [numéro]", carte: "https://maps.google.com/?q=Sicap+Foire+Dakar" },
    { id: "mbao", nom: "Zac Mbao", zone: "Mbao", adresse: "[Adresse], Zac Mbao", horaires: "9h – 18h", ouverture: 9, fermeture: 18, telephone: "+221 [numéro]", carte: "https://maps.google.com/?q=Zac+Mbao" },
    { id: "keur", nom: "Keur Massar", zone: "Keur Massar", adresse: "[Adresse], Keur Massar", horaires: "[Horaires]", ouverture: 10, fermeture: 18, telephone: "+221 [numéro]", carte: "https://maps.google.com/?q=Keur+Massar" }
  ],

  temoignages: [
    { texte: "[Témoignage client n°1, publié avec son autorisation.]", auteur: "[Prénom N.] — [Fonction]" },
    { texte: "[Témoignage client n°2, publié avec son autorisation.]", auteur: "[Prénom N.] — [Fonction]" },
    { texte: "[Témoignage client n°3, publié avec son autorisation.]", auteur: "[Prénom N.] — [Fonction]" }
  ],

  episodes: [
    { numero: "03", titre: "[Titre de l'épisode]", duree: "[Durée]", url: "https://www.youtube.com/" },
    { numero: "02", titre: "[Titre de l'épisode]", duree: "[Durée]", url: "https://www.youtube.com/" },
    { numero: "01", titre: "[Titre de l'épisode]", duree: "[Durée]", url: "https://www.youtube.com/" }
  ],

  actualites: [
    { date: "[Date]", categorie: "[Catégorie]", titre: "[Titre du post d'actualité]", url: "#" },
    { date: "[Date]", categorie: "[Catégorie]", titre: "[Titre du post d'actualité]", url: "#" },
    { date: "[Date]", categorie: "[Catégorie]", titre: "[Titre du post d'actualité]", url: "#" }
  ]
};

/* Petits utilitaires partagés */
window.fmtPrix = function (p) {
  return p == null ? "[PRIX] FCFA" : p.toLocaleString("fr-FR").replace(/ | /g, " ") + " FCFA";
};
window.fmtDuree = function (min) {
  var h = Math.floor(min / 60), m = min % 60;
  if (!h) return m + " min";
  return h + "h" + (m ? String(m).padStart(2, "0") : "");
};
window.nomComplet = function () { return SITE.nom.prenom + " " + SITE.nom.nomFamille; };
