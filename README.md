# Flowjo

Application Skyjo en ligne (Nuxt 4) avec:

- mode solo (IA)
- mode multijoueur via WebSocket
- authentification better-auth (Google)
- profil, amis et leaderboard
- PWA + packaging mobile avec Capacitor

## Stack

- Nuxt 4 + Vue 3 + TypeScript strict
- Pinia
- Nitro WebSocket
- Drizzle ORM + MySQL
- @nuxt/ui
- PWA (@vite-pwa/nuxt)

## Prerequis

- Node.js 20+
- npm 10+
- MySQL 8+

## Installation

```bash
npm install
```

## Configuration

1. Copier l'exemple d'environnement:

```bash
cp .env.example .env
```

1. Completer les variables minimales:

- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL`
- `WS_URL`
- `JWT_SECRET`
- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`

1. (Optionnel) Configurer Google OAuth:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- Redirect URI: `{BETTER_AUTH_URL}/api/auth/callback/google`

## Base de donnees

Generer une migration:

```bash
npm run db:generate
```

Appliquer les migrations:

```bash
npm run db:migrate
```

Pousser le schema (mode direct Drizzle):

```bash
npm run db:push
```

Ouvrir Drizzle Studio:

```bash
npm run db:studio
```

## Developpement

Lancer en local:

```bash
npm run dev
```

## Qualite de code

Typecheck:

```bash
npm run typecheck
```

Lint:

```bash
npm run lint
npm run lint:fix
```

Format:

```bash
npm run format:check
npm run format
```

## Build et preview

```bash
npm run build
npm run preview
```

Verification complete avant mise en prod:

```bash
npm run prod:check
```

## Mobile (Capacitor)

Synchroniser le build web vers Capacitor:

```bash
npm run cap:sync
```

Ouvrir les projets natifs:

```bash
npm run cap:ios
npm run cap:android
```
