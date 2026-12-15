/* Parcours de réservation : prestation → boutique et créneau → coordonnées et paiement → confirmation */
(function () {
  var S = window.SITE;
  var PRESTAS = S.prestations.filter(function (p) { return p.actif; });
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var JOURS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
  var LIBELLES = ["Prestation", "Boutique et créneau", "Paiement", "Confirmation"];

  var auj = new Date();
  var st = {
    etape: 1, presta: null, shop: null, date: null, heure: null, pay: "wave",
    mois: auj.getMonth(), annee: auj.getFullYear(),
    nom: "", prenom: "", tel: "", email: "", cgv: false, resa: null
  };
  var pre = new URLSearchParams(location.search).get("prestation");
  if (PRESTAS.some(function (p) { return p.id === pre; })) st.presta = pre;

  var $ = function (id) { return document.getElementById(id); };
  var panneau = $("panneau");
  var presta = function () { return PRESTAS.find(function (p) { return p.id === st.presta; }) || null; };
  var shop = function () { return S.boutiques.find(function (b) { return b.id === st.shop; }) || null; };
  var iso = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  var hhmm = function (m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
  var dateLisible = function (s) { var p = s.split("-"); return Number(p[2]) + " " + MOIS[Number(p[1]) - 1] + " " + p[0]; };
  var acompte = function (p) { return p && p.prix != null ? Math.round(p.prix * S.acomptePourcent / 100 / 100) * 100 : null; };

  function indisponible(d) {
    var s = iso(d);
    if (S.joursFermes.indexOf(d.getDay()) !== -1) return true;
    return S.indisponibilites.some(function (x) { return typeof x === "string" ? x === s : s >= x.du && s <= x.au; });
  }
  function limite() { return new Date(Date.now() + S.delaiMinHeures * 3600 * 1000); }

  function creneaux(dateISO, b) {
    dateISO = dateISO || st.date; b = b || shop();
    var p = presta();
    if (!b || !p || !dateISO) return [];
    var pris = Resa.creneauxPris(b.id, dateISO), lim = limite(), out = [];
    for (var m = b.ouverture * 60; m + p.dureeMin <= b.fermeture * 60; m += 60) {
      var debut = new Date(dateISO + "T" + hhmm(m) + ":00");
      var chevauche = pris.some(function (x) { return m < x.fin && m + p.dureeMin > x.debut; });
      out.push({ min: m, libre: !chevauche && debut >= lim });
    }
    return out;
  }

  // Un jour n'est proposé que s'il reste un créneau libre (boutique choisie, ou l'une d'elles)
  function jourAvecCreneau(s) {
    var liste = shop() ? [shop()] : S.boutiques;
    return liste.some(function (b) { return creneaux(s, b).some(function (c) { return c.libre; }); });
  }

  function peutContinuer() {
    if (st.etape === 1) return !!st.presta;
    if (st.etape === 2) return !!(st.shop && st.date && st.heure != null);
    if (st.etape === 3) return !!(st.nom.trim() && st.prenom.trim() && st.tel.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(st.email.trim()) && st.cgv);
    return false;
  }

  /* ---------- Rendu ---------- */
  function rendre(focusCle) {
    $("etapes").innerHTML = LIBELLES.map(function (l, i) {
      var n = i + 1;
      return '<li' + (n === st.etape ? ' aria-current="step"' : n < st.etape ? ' class="faite"' : "") + '><b>' + n + '</b><span>' + l + '</span></li>';
    }).join("");

    var h = "";
    if (st.etape === 1) h = etape1();
    else if (st.etape === 2) h = etape2();
    else if (st.etape === 3) h = etape3();
    else h = etape4();

    if (st.etape < 4) {
      h += '<div class="resa-actions">' +
        (st.etape > 1 ? '<button type="button" class="btn btn-retour" data-action="retour">Retour</button>' : '<a class="btn btn-retour" href="index.html#prestations">Annuler</a>') +
        '<button type="button" class="btn btn-or" data-action="suivant"' + (peutContinuer() ? "" : ' aria-disabled="true"') + '>' +
        (st.etape === 3 ? "Payer l'acompte" : "Continuer") + '</button></div>' +
        '<p class="erreur" id="resa-erreur" role="alert" hidden></p>';
    }
    panneau.innerHTML = h;
    recap();

    if (focusCle) {
      var el = panneau.querySelector('[data-cle="' + focusCle + '"]');
      if (el && !el.disabled) el.focus();
    }
  }

  function etape1() {
    var groupes = {};
    PRESTAS.forEach(function (p) { (groupes[p.groupe] = groupes[p.groupe] || []).push(p); });
    return '<h2>1. Choisissez votre prestation</h2>' + Object.keys(groupes).map(function (g) {
      return '<fieldset class="groupe"><legend class="surtitre">' + esc(g === "Soin spécifique" ? "Soins spécifiques · L'Héritage PILERA" : g) + '</legend>' +
        groupes[g].map(function (p) {
          return '<button type="button" class="choix" data-presta="' + p.id + '" data-cle="p-' + p.id + '" aria-pressed="' + (st.presta === p.id) + '">' +
            '<span><span class="nom">' + esc(p.nom) + '</span><span class="sous">Durée ' + fmtDuree(p.dureeMin) + '</span></span>' +
            '<span class="prix">' + fmtPrix(p.prix) + '</span></button>';
        }).join("") + '</fieldset>';
    }).join("");
  }

  function etape2() {
    var h = '<h2>2. Boutique et créneau</h2>' +
      '<fieldset class="groupe"><legend style="font-weight:600">Dans quelle boutique ?</legend><div class="grille-shops">' +
      S.boutiques.map(function (b) {
        return '<button type="button" class="choix" data-shop="' + b.id + '" data-cle="s-' + b.id + '" aria-pressed="' + (st.shop === b.id) + '">' +
          '<span class="nom" style="font-size:16px">' + esc(b.nom) + '</span><span class="sous" style="font-size:13px">' + esc(b.horaires) + '</span></button>';
      }).join("") + '</div></fieldset>';

    // Calendrier
    var premier = new Date(st.annee, st.mois, 1), nbJours = new Date(st.annee, st.mois + 1, 0).getDate();
    var decalage = (premier.getDay() + 6) % 7; // lundi en premier
    var lim = limite(), limJour = new Date(lim.getFullYear(), lim.getMonth(), lim.getDate());
    var moisPrecPossible = new Date(st.annee, st.mois, 1) > new Date(auj.getFullYear(), auj.getMonth(), 1);
    var max = new Date(auj.getFullYear(), auj.getMonth() + 3, 1), moisSuivPossible = new Date(st.annee, st.mois + 1, 1) < max;
    h += '<div class="cal-entete"><span class="mois" id="mois-titre">' + MOIS[st.mois] + ' ' + st.annee + '</span>' +
      '<div class="cal-nav"><button type="button" data-mois="-1" data-cle="m-1" aria-label="Mois précédent"' + (moisPrecPossible ? "" : " disabled") + '>←</button>' +
      '<button type="button" data-mois="1" data-cle="m1" aria-label="Mois suivant"' + (moisSuivPossible ? "" : " disabled") + '>→</button></div></div>' +
      '<p class="muted" style="font-size:13px;margin-top:-12px">Barré = indisponible</p>' +
      '<div class="calendrier" role="group" aria-labelledby="mois-titre">' + JOURS.map(function (j) { return '<span class="jsem" aria-hidden="true">' + j + '</span>'; }).join("");
    for (var k = 0; k < decalage; k++) h += '<span></span>';
    for (var n = 1; n <= nbJours; n++) {
      var d = new Date(st.annee, st.mois, n), s = iso(d);
      var bloque = d < limJour || indisponible(d) || !jourAvecCreneau(s);
      h += '<button type="button" data-date="' + s + '" data-cle="d-' + s + '" aria-pressed="' + (st.date === s) + '" aria-label="' + n + ' ' + MOIS[st.mois] + (bloque ? ", indisponible" : "") + '"' + (bloque ? " disabled" : "") + '>' + n + '</button>';
    }
    h += '</div>';

    if (st.date) {
      var cr = creneaux(), p = presta(), b = shop();
      h += '<div style="display:flex;flex-direction:column;gap:12px"><span style="font-weight:600">Créneaux du ' + dateLisible(st.date) + ' · ' + (b ? esc(b.nom) : "boutique à choisir") + '</span>';
      if (!b) h += '<p class="muted">Choisissez d\'abord une boutique.</p>';
      else if (!cr.some(function (c) { return c.libre; })) h += '<p class="muted">Plus aucun créneau ce jour-là. Choisissez une autre date.</p>';
      h += '<div class="creneaux">' + cr.map(function (c) {
        return '<button type="button" data-heure="' + c.min + '" data-cle="h-' + c.min + '" aria-pressed="' + (st.heure === c.min) + '"' + (c.libre ? "" : ' disabled aria-label="' + hhmm(c.min) + ', déjà pris"') + '>' + hhmm(c.min) + '</button>';
      }).join("") + '</div>';
      if (st.heure != null && p) h += '<span class="muted" style="font-size:13px">Durée du soin : ' + fmtDuree(p.dureeMin) + ' · fin prévue vers ' + hhmm(st.heure + p.dureeMin).replace(":", "h") + '.</span>';
      else h += '<span class="muted" style="font-size:13px">Choisissez une heure de début.</span>';
      h += '</div>';
    }
    return h;
  }

  function etape3() {
    var p = presta(), a = acompte(p);
    var champ = function (nom, lib, type, auto) {
      return '<label class="champ" style="text-transform:none;font-size:14px;font-weight:500">' + lib +
        '<input type="' + type + '" name="' + nom + '" autocomplete="' + auto + '" value="' + esc(st[nom]) + '" required></label>';
    };
    return '<h2>3. Vos coordonnées et le paiement</h2>' +
      '<div class="grille-2">' + champ("nom", "Nom", "text", "family-name") + champ("prenom", "Prénom", "text", "given-name") +
      champ("tel", "Téléphone (WhatsApp)", "tel", "tel") + champ("email", "E-mail", "email", "email") + '</div>' +
      '<fieldset class="groupe"><legend style="font-weight:600">Moyen de paiement</legend><div class="paiements">' +
      '<button type="button" class="choix" data-pay="wave" data-cle="pay-wave" aria-pressed="' + (st.pay === "wave") + '"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 12c2.5-4 5-4 7.5 0s5 4 7.5 0 3.5-3 5-1"/></svg>Wave</button>' +
      '<button type="button" class="choix" data-pay="carte" data-cle="pay-carte" aria-pressed="' + (st.pay === "carte") + '"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>Carte bancaire</button>' +
      '</div></fieldset>' +
      '<div class="montants"><div><span>Acompte à payer maintenant (' + S.acomptePourcent + ' %)</span><span class="fort">' + (a == null ? "[ACOMPTE] FCFA" : fmtPrix(a)) + '</span></div>' +
      '<div class="muted"><span>Reste à régler en boutique</span><span>' + (a == null ? "[RESTE] FCFA" : fmtPrix(p.prix - a)) + '</span></div></div>' +
      '<label class="consent" style="grid-column:auto"><input type="checkbox" name="cgv"' + (st.cgv ? " checked" : "") + '> <span>J\'accepte les <a href="mentions-legales.html#conditions" target="_blank">conditions de réservation</a> et la <a href="confidentialite.html" target="_blank">politique de confidentialité</a>.</span></label>' +
      '<p class="muted" style="font-size:13px;line-height:1.6">Paiement sécurisé sur la page du prestataire : aucune donnée bancaire n\'est enregistrée sur ce site. Le créneau est bloqué ' + S.blocageMinutes + ' minutes pendant le paiement.</p>';
  }

  function etape4() {
    var r = st.resa, b = shop();
    var wa = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent("Bonjour, j'ai réservé (réf. " + r.reference + ").");
    return '<div class="confirme"><span class="coche"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg></span>' +
      '<div style="display:flex;flex-direction:column;gap:4px"><h2 tabindex="-1" data-cle="titre-ok">Paiement reçu, réservation confirmée</h2>' +
      '<span class="muted">Référence : <strong style="color:var(--texte)">' + r.reference + '</strong> · confirmation envoyée par e-mail et WhatsApp</span></div></div>' +
      '<div style="display:flex;flex-direction:column;gap:12px"><span class="surtitre">Vos contacts pour ce rendez-vous</span><div class="cartes-contact">' +
      '<div><span class="muted" style="font-size:13px">WhatsApp · Madame Touré</span><span style="font-weight:600">' + esc(S.telephone) + '</span><a class="btn btn-or btn-petit" style="align-self:flex-start;margin-top:6px" href="' + wa + '" target="_blank" rel="noopener">Écrire sur WhatsApp</a></div>' +
      '<div><span class="muted" style="font-size:13px">Boutique ' + esc(b.nom) + '</span><span style="font-weight:600">' + esc(b.adresse) + '</span><span class="muted" style="font-size:14px">' + esc(b.horaires) + ' · ' + esc(b.telephone) + '</span><a class="btn btn-ligne btn-petit" style="align-self:flex-start;margin-top:6px" href="' + esc(b.carte) + '" target="_blank" rel="noopener">Itinéraire ↗</a></div>' +
      '<div><span class="muted" style="font-size:13px">E-mail professionnel</span><span style="font-weight:600">' + esc(S.email) + '</span></div>' +
      '<div><span class="muted" style="font-size:13px">Modifier ou annuler</span><span style="font-size:14px;line-height:1.5">Contactez-nous au moins [XX h] avant le rendez-vous.</span></div>' +
      '</div></div>' +
      '<div><span style="font-weight:600">Suivi de la réservation</span><ul class="suivi" style="margin-top:14px">' +
      '<li class="fait">Acompte reçu (' + (st.pay === "carte" ? "Carte bancaire" : "Wave") + ')</li><li class="fait">Réservation confirmée</li>' +
      '<li>Rappel la veille par WhatsApp</li><li>Soin réalisé · reste réglé en boutique</li></ul></div>' +
      '<div class="resa-actions"><a class="btn btn-retour" href="reservation.html">Nouvelle réservation</a><a class="btn btn-or" href="ma-reservation.html">Suivre ma réservation</a></div>';
  }

  function recap() {
    var p = presta(), b = shop();
    $("r-presta").textContent = p ? p.nom + " · " + fmtDuree(p.dureeMin) : "—";
    $("r-shop").textContent = b ? b.nom : "—";
    $("r-date").textContent = st.date && st.heure != null ? dateLisible(st.date) + " · " + hhmm(st.heure) : st.date ? dateLisible(st.date) : "—";
    $("r-pay").textContent = st.etape >= 3 ? (st.pay === "carte" ? "Carte bancaire" : "Wave") : "—";
    $("r-prix").textContent = p ? fmtPrix(p.prix) : "—";
  }

  /* ---------- Paiement (simulation du prestataire) ----------
     En production : le serveur crée la transaction chez l'agrégateur (PayTech / PayDunya),
     redirige vers sa page sécurisée, et ne passe la réservation en « Confirmée »
     qu'à réception du webhook signé. */
  function payer() {
    var p = presta(), b = shop();
    var resa = {
      reference: Resa.nouvelleReference(), prestation: p.nom, prestationId: p.id, boutique: b.id, boutiqueNom: b.nom,
      date: st.date, heureMin: st.heure, dureeMin: p.dureeMin, nom: st.nom.trim(), prenom: st.prenom.trim(),
      telephone: st.tel.trim(), email: st.email.trim(), paiement: st.pay, montant: p.prix, acompte: acompte(p),
      statut: "En attente de paiement", creeLe: new Date().toISOString()
    };
    var voile = document.createElement("div");
    voile.className = "voile";
    voile.innerHTML = '<div class="fenetre" role="dialog" aria-modal="true" aria-labelledby="pay-titre">' +
      '<p class="demo">Démonstration : cette fenêtre remplace la page sécurisée ' + (st.pay === "carte" ? "de paiement par carte" : "Wave") + ' du prestataire.</p>' +
      '<h2 id="pay-titre">' + (st.pay === "carte" ? "Paiement par carte" : "Paiement Wave") + '</h2>' +
      '<p>Montant : <strong>' + (resa.acompte == null ? "[ACOMPTE] FCFA" : fmtPrix(resa.acompte)) + '</strong><br><span class="muted">Réf. ' + resa.reference + '</span></p>' +
      '<div class="boutons" style="justify-content:flex-start"><button type="button" class="btn btn-ligne" data-r="non">Abandonner</button><button type="button" class="btn btn-prune" data-r="oui">Simuler un paiement réussi</button></div></div>';
    document.body.appendChild(voile);
    voile.querySelector('[data-r="oui"]').focus();
    voile.addEventListener("click", function (e) {
      var r = e.target.getAttribute("data-r");
      if (!r) return;
      voile.remove();
      if (r === "oui") {
        resa.statut = "Confirmée";
        Resa.enregistrer(resa);
        suivre("paiement_reussi", { prestation: p.id, montant: resa.acompte });
        st.resa = resa; st.etape = 4;
        rendre("titre-ok");
      } else {
        var err = $("resa-erreur");
        err.textContent = "Paiement abandonné : aucune somme n'a été prélevée. Le créneau sera libéré après " + S.blocageMinutes + " minutes.";
        err.hidden = false;
      }
    });
  }

  /* ---------- Événements ---------- */
  panneau.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    var d = t.dataset, cle = d.cle;
    if (d.presta) { st.presta = d.presta; st.heure = null; }
    else if (d.shop) { st.shop = d.shop; st.heure = null; }
    else if (d.mois) {
      var m = new Date(st.annee, st.mois + Number(d.mois), 1);
      st.mois = m.getMonth(); st.annee = m.getFullYear();
    }
    else if (d.date) { st.date = d.date; st.heure = null; }
    else if (d.heure) { st.heure = Number(d.heure); }
    else if (d.pay) { st.pay = d.pay; }
    else if (d.action === "retour") { st.etape--; rendre(); panneau.focus(); return; }
    else if (d.action === "suivant") {
      if (!peutContinuer()) {
        var err = $("resa-erreur");
        err.textContent = st.etape === 1 ? "Choisissez une prestation." : st.etape === 2 ? "Choisissez une boutique, une date et une heure." : "Remplissez vos coordonnées (e-mail valide) et acceptez les conditions.";
        err.hidden = false; return;
      }
      if (st.etape === 3) { payer(); return; }
      st.etape++; rendre(); panneau.focus(); window.scrollTo({ top: 0 }); return;
    }
    else return;
    rendre(cle);
  });

  // Champs de l'étape 3 : on met à jour l'état sans tout redessiner (garde le focus)
  panneau.addEventListener("input", function (e) {
    var t = e.target;
    if (t.name === "cgv") st.cgv = t.checked;
    else if (t.name in st) st[t.name] = t.value;
    var btn = panneau.querySelector('[data-action="suivant"]');
    if (btn) { if (peutContinuer()) btn.removeAttribute("aria-disabled"); else btn.setAttribute("aria-disabled", "true"); }
  });
  panneau.addEventListener("change", function (e) { if (e.target.name === "cgv") panneau.dispatchEvent(new Event("input")); });

  rendre();
})();
