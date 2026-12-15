/* Code partagé par toutes les pages */
(function () {
  var S = window.SITE;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  window.esc = esc;

  // Nom public, coordonnées
  document.querySelectorAll("[data-nom-logo], [data-nom-h1]").forEach(function (el) {
    el.innerHTML = esc(S.nom.prenom) + " <span>" + esc(S.nom.nomFamille) + "</span>";
  });
  document.querySelectorAll("[data-nom-texte]").forEach(function (el) { el.textContent = nomComplet(); });
  document.querySelectorAll("[data-titre-pro]").forEach(function (el) { el.textContent = S.titrePro; });
  document.querySelectorAll("[data-email]").forEach(function (el) { el.textContent = S.email; });
  document.querySelectorAll("[data-tel]").forEach(function (el) { el.textContent = S.telephone; });
  document.querySelectorAll("[data-insta]").forEach(function (el) { el.textContent = S.instagram; });
  document.querySelectorAll("[data-annee]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---- Mesure d'audience : rien n'est envoyé sans consentement ---- */
  window.dataLayer = window.dataLayer || [];
  window.suivre = function (evenement, details) {
    if (localStorage.getItem("consentement-cookies") !== "oui") return;
    window.dataLayer.push(Object.assign({ event: evenement }, details || {}));
  };
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-suivi]");
    if (a) suivre("clic_reserver", { emplacement: a.getAttribute("data-suivi") });
  });

  // Bandeau cookies : refuser aussi simple qu'accepter
  if (!localStorage.getItem("consentement-cookies")) {
    var b = document.createElement("div");
    b.className = "cookies";
    b.setAttribute("role", "dialog");
    b.setAttribute("aria-label", "Cookies de mesure d'audience");
    b.innerHTML = '<p>Ce site utilise des cookies de mesure d\'audience pour améliorer votre visite, uniquement si vous l\'acceptez. <a href="confidentialite.html">En savoir plus</a></p>' +
      '<div class="boutons"><button type="button" class="btn btn-ligne" data-c="non">Refuser</button><button type="button" class="btn btn-prune" data-c="oui">Accepter</button></div>';
    document.body.appendChild(b);
    b.addEventListener("click", function (e) {
      var c = e.target.getAttribute("data-c");
      if (!c) return;
      localStorage.setItem("consentement-cookies", c);
      b.remove();
      // Ici : charger Google Analytics 4 si c === "oui"
    });
  }

  /* ---- Réservations : stockage de DÉMONSTRATION dans le navigateur ----
     En production, ces fonctions appellent le serveur (extension de réservation
     + webhook du prestataire de paiement). */
  window.Resa = {
    toutes: function () {
      try { return JSON.parse(localStorage.getItem("reservations-demo") || "[]"); } catch (e) { return []; }
    },
    enregistrer: function (r) {
      var l = Resa.toutes(); l.push(r);
      localStorage.setItem("reservations-demo", JSON.stringify(l));
    },
    nouvelleReference: function () {
      var annee = new Date().getFullYear();
      var n = Resa.toutes().length + 142;
      return "AP-" + annee + "-" + String(n).padStart(4, "0");
    },
    chercher: function (ref, email) {
      ref = (ref || "").trim().toUpperCase(); email = (email || "").trim().toLowerCase();
      return Resa.toutes().find(function (r) { return r.reference === ref && r.email.toLowerCase() === email; }) || null;
    },
    creneauxPris: function (boutique, dateISO) {
      return Resa.toutes().filter(function (r) { return r.boutique === boutique && r.date === dateISO && r.statut !== "Expirée" && r.statut !== "Annulée"; })
        .map(function (r) { return { debut: r.heureMin, fin: r.heureMin + r.dureeMin }; });
    }
  };
})();
