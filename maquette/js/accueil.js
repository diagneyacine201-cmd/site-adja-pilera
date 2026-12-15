/* Page d'accueil : contenus générés depuis data.js */
(function () {
  var S = window.SITE;
  var lecture = function (taille) {
    return '<span class="lecture"><svg width="' + taille + '" height="' + taille + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span>';
  };

  /* Menu burger */
  var burger = document.querySelector(".burger"), menu = document.getElementById("menu");
  function fermerMenu() { menu.classList.remove("ouvert"); burger.setAttribute("aria-expanded", "false"); burger.setAttribute("aria-label", "Ouvrir le menu"); }
  burger.addEventListener("click", function () {
    var ouvert = menu.classList.toggle("ouvert");
    burger.setAttribute("aria-expanded", String(ouvert));
    burger.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu");
  });
  menu.addEventListener("click", function (e) { if (e.target.tagName === "A") fermerMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fermerMenu(); });

  /* Prestations (même source que la réservation) */
  var actives = S.prestations.filter(function (p) { return p.actif; });
  function carte(p, copie) {
    return '<div class="carte-presta"' + (copie ? ' aria-hidden="true"' : "") + '>' +
      '<span class="surtitre">' + esc(p.groupe) + '</span>' +
      '<h3>' + esc(p.nom) + '</h3>' +
      '<span class="infos">' + fmtDuree(p.dureeMin) + ' · <strong>' + fmtPrix(p.prix) + '</strong></span>' +
      '<a href="reservation.html?prestation=' + p.id + '" class="btn btn-prune btn-petit" data-suivi="reserver-carte"' + (copie ? ' tabindex="-1"' : "") + '>Réserver<span class="sr-only"> ' + esc(p.nom) + '</span></a></div>';
  }
  // Les cartes sont dupliquées pour un défilement continu ; la copie est masquée aux lecteurs d'écran.
  document.getElementById("rail-prestations").innerHTML =
    actives.map(function (p) { return carte(p, false); }).join("") +
    actives.map(function (p) { return carte(p, true); }).join("");

  /* Podcast */
  document.querySelectorAll("[data-chaine]").forEach(function (a) { a.href = S.youtubeChaine; });
  var ep = S.episodes, dernier = ep[0];
  document.getElementById("podcast-grille").innerHTML =
    '<a class="pod-principal" href="' + esc(dernier.url) + '" target="_blank" rel="noopener" data-suivi="podcast">' +
      '<span class="vignette"><span class="photo">Vidéo — Madame Touré face caméra</span>' + lecture(34) + '</span>' +
      '<span style="display:flex;flex-direction:column;gap:6px"><span class="pod-meta">Dernier épisode · Ép. ' + esc(dernier.numero) + ' · ' + esc(dernier.duree) + '</span>' +
      '<span class="pod-titre">' + esc(dernier.titre) + '</span><span class="sr-only">Regarder sur YouTube (nouvel onglet)</span></span></a>' +
    '<div class="pod-liste">' + ep.slice(1, 4).map(function (e) {
      return '<a class="pod-item" href="' + esc(e.url) + '" target="_blank" rel="noopener">' +
        '<span class="vignette"><span class="photo" style="font-size:11px">Miniature</span>' + lecture(16) + '</span>' +
        '<span style="display:flex;flex-direction:column;gap:6px"><span class="pod-meta">Ép. ' + esc(e.numero) + ' · ' + esc(e.duree) + '</span>' +
        '<span class="pod-titre">' + esc(e.titre) + '</span><span class="sr-only">Regarder sur YouTube (nouvel onglet)</span></span></a>';
    }).join("") +
    '<p class="pod-texte">[Une phrase sur le podcast : les thèmes abordés et pour qui.]</p></div>';

  /* Boutiques */
  document.getElementById("grille-boutiques").innerHTML = S.boutiques.map(function (b) {
    return '<article class="boutique"><div class="photo">Photo de la boutique ' + esc(b.nom) + '</div>' +
      '<div class="boutique-corps"><span class="surtitre">Boutique · ' + esc(b.zone) + '</span><h3>' + esc(b.nom) + '</h3>' +
      '<dl><div><dt>Adresse</dt> · <dd>' + esc(b.adresse) + '</dd></div><div><dt>Horaires</dt> · <dd>' + esc(b.horaires) + '</dd></div><div><dt>Téléphone</dt> · <dd>' + esc(b.telephone) + '</dd></div></dl>' +
      '<a class="btn btn-or" href="' + esc(b.carte) + '" target="_blank" rel="noopener">Itinéraire ↗<span class="sr-only"> vers ' + esc(b.nom) + ' (nouvel onglet)</span></a></div></article>';
  }).join("");

  /* Témoignages : défilement manuel uniquement */
  var T = S.temoignages, i = 0;
  var points = document.getElementById("t-points");
  points.innerHTML = T.map(function (_, k) { return '<button type="button" aria-label="Témoignage ' + (k + 1) + '"></button>'; }).join("");
  function afficher(k) {
    i = (k + T.length) % T.length;
    document.getElementById("t-texte").textContent = T[i].texte;
    document.getElementById("t-auteur").textContent = T[i].auteur;
    points.querySelectorAll("button").forEach(function (b, n) { b.setAttribute("aria-current", n === i ? "true" : "false"); });
  }
  document.getElementById("t-prec").addEventListener("click", function () { afficher(i - 1); });
  document.getElementById("t-suiv").addEventListener("click", function () { afficher(i + 1); });
  points.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    afficher([].indexOf.call(points.children, b));
  });
  afficher(0);

  /* Actualités : les 3 plus récentes */
  document.getElementById("grille-actus").innerHTML = S.actualites.slice(0, 3).map(function (a) {
    return '<a class="actu" href="' + esc(a.url) + '"><div class="photo" role="img" aria-label="Visuel du post">Visuel du post</div>' +
      '<span class="actu-meta">' + esc(a.date) + ' · ' + esc(a.categorie) + '</span><span class="actu-titre">' + esc(a.titre) + '</span></a>';
  }).join("");

  /* Formulaire de contact */
  var form = document.getElementById("form-contact"), err = document.getElementById("contact-erreur");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    err.hidden = true;
    if (form.site_web.value) return; // anti-spam : robot détecté
    var manque = [].filter.call(form.querySelectorAll("[required]"), function (c) { return c.type === "checkbox" ? !c.checked : !c.value.trim(); });
    if (manque.length) {
      err.textContent = manque.some(function (c) { return c.type === "checkbox"; }) && manque.length === 1
        ? "Merci de cocher la case de consentement." : "Merci de remplir tous les champs.";
      err.hidden = false; manque[0].focus(); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value.trim())) {
      err.textContent = "L'adresse e-mail ne semble pas valide."; err.hidden = false; form.email.focus(); return;
    }
    // En production : envoi au serveur (extension de formulaire + SMTP) avec accusé de réception.
    var ok = document.createElement("p");
    ok.className = "message-ok"; ok.setAttribute("role", "status");
    ok.textContent = "Merci " + form.prenom.value.trim() + ", votre message a bien été envoyé. Un accusé de réception vous a été adressé par e-mail.";
    form.reset();
    form.querySelector(".btn").before(ok);
  });
})();
