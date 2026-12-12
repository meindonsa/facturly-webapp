# facturly-webapp

Application web de Facturly pour les membres d'une organisation (OWNER et COLLABORATOR). Le même dépôt contient la landing page (`/`) et l'application (`/app`).

## Stack

Vue 3, Vite, TypeScript, Pinia, vue-router, Tailwind 4, Boxicons v2, Axios. Déploiement sur Vercel.

## Démarrer

```sh
NPM_TOKEN=<jeton GitHub read:packages> npm ci   # @meindonsa/security-storage est un paquet privé
npm run dev
npm run build                                     # vérification des types + build
```

Variable d'environnement : `VITE_PROXY_URL`, l'URL de base de `facturly-api` (sans barre finale).

## Organisation du code

```
src/
  core/        http (client axios, erreurs), session (stockage chiffré, JWT), router, stores Pinia
  layouts/     AuthLayout (écrans publics), AppLayout (rail de navigation, barre du bas sur mobile)
  features/    landing, auth, app, system (maintenance)
  shared/      composants, types de l'API, formats (FCFA, JJ/MM/AAAA)
```

## Routes

| Route | Écran |
| --- | --- |
| `/` | Landing page (reste accessible pendant une maintenance) |
| `/app/login` | Connexion, avec l'étape du code MFA si elle est activée |
| `/app/register` | Inscription : compte OWNER et organisation (en attente d'activation) |
| `/app/forgot-password` | Demande de lien de réinitialisation |
| `/reset-password?token=…` | Choix du mot de passe (réinitialisation, invitation, premier mot de passe), lien envoyé par l'API |
| `/app/…` | Partie connectée |

## Conventions avec l'API

- Chaque requête envoie `X-Client-App: webapp`. Une réponse `503` `MAINTENANCE` affiche l'écran de maintenance de la partie app.
- Les réponses arrivent dans l'enveloppe `{ success, data, error }` ; le client la déballe et convertit les erreurs en `ApiError` (`code`, `message`).
- Le jeton d'accès est rafraîchi avant son expiration (lue dans le JWT) et après un `401`.
- Les comptes ADMIN sont refusés : ils utilisent le backoffice.
