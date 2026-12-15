# Site d'Adja Pilera (Madame Touré)

Next.js + Payload CMS. Le site public et l'administration tournent dans la même application.

## Démarrer

```powershell
npm install
npm run seed      # une seule fois : contenus de la maquette
npm run dev
```

- Site : http://localhost:3000
- Administration : http://localhost:3000/admin (à la première visite, créer le compte administrateur)

## Organisation

| Dossier | Contenu |
|---|---|
| `src/collections`, `src/globals` | Ce que Madame Touré gère dans l'administration : prestations, boutiques, indisponibilités, réservations, messages, témoignages, podcast, actualités, réglages |
| `src/app/(frontend)` | Pages publiques : accueil, `/reservation`, `/ma-reservation`, `/actualites/<slug>`, pages légales |
| `src/app/(frontend)/actions.ts` | Actions serveur : créneaux, réservation, suivi, contact |
| `src/lib/creneaux.ts` | Calcul des créneaux libres (fermetures, indisponibilités, délai minimum, chevauchements) |
| `src/lib/paiement.ts` | Paiement : mode `simulation` ou `paytech` |
| `src/app/(frontend)/paiement/ipn` | Notification serveur PayTech : seule à confirmer une réservation |
| `maquette/` | Première version statique (référence de design) |

## Règles de réservation

- Le créneau est bloqué pendant le paiement (`blocageMinutes`), puis libéré automatiquement.
- Un rendez-vous bloque l'horaire dans **toutes** les boutiques (Madame Touré ne peut pas être à deux endroits) : voir `CONFLIT_TOUTES_BOUTIQUES` dans `src/lib/creneaux.ts`.
- Heure de Dakar = UTC.

## Reste à faire avant la mise en ligne

- [ ] Compte PayTech (NINEA, RCCM) puis `PAIEMENT_MODE=paytech` et vérification des champs de l'IPN avec la documentation PayTech
- [ ] E-mails réels : Brevo (SMTP) dans `src/lib/email.ts`, avec SPF, DKIM et DMARC
- [ ] Rappel la veille (tâche planifiée)
- [ ] Base PostgreSQL (`@payloadcms/db-postgres`) et stockage des images en production
- [ ] Contenus réels (textes entre crochets, photos, prix des coachings)
- [ ] Déclaration CDP
