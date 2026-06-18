# AGENTS.md

## Cursor Cloud specific instructions

### Aperçu du dépôt

Le dépôt contient une application web sous `presence-app/` : **PresenceHub**, une
application de gestion de présence (Next.js 16 App Router + TypeScript + Tailwind v4,
base de données SQLite via Prisma). Le reste du dépôt (`0x00-vagrant/`, `README.md`)
ne contient que des fichiers d'exercice et n'a rien à exécuter.

Toutes les commandes ci-dessous s'exécutent depuis `presence-app/`. Les scripts npm
standard et la procédure d'installation sont documentés dans `presence-app/README.md` ;
ne pas dupliquer, s'y référer.

### Démarrage des services (gotchas non évidents)

- **`.env` requis et non versionné** : Prisma lit `DATABASE_URL` depuis `presence-app/.env`,
  qui est ignoré par git (`.gitignore`). S'il est absent, créer
  `presence-app/.env` contenant `DATABASE_URL="file:./dev.db"` avant toute commande
  Prisma ou `npm run dev`, sinon Prisma échoue.
- **Base SQLite à initialiser** : le fichier `prisma/dev.db` est ignoré par git. S'il
  n'existe pas, appliquer les migrations puis (optionnel) peupler :
  `npx prisma migrate deploy` (ou `npm run db:migrate` en dev) puis `npm run db:seed`.
- **Client Prisma** : généré automatiquement par le hook `postinstall` (`prisma generate`)
  lors de `npm install` — pas d'étape manuelle. Après modification de `schema.prisma`,
  relancer `npx prisma generate`.
- **Serveur de dev** : `npm run dev` (Next.js + Turbopack) écoute sur le port 3000.
- **Lint préexistant** : `npm run lint` signale actuellement 2 erreurs préexistantes
  dans le code applicatif (`src/app/history/page.tsx` règle `react-hooks/purity` et
  `src/app/attendance/page.tsx` règle `react-hooks/set-state-in-effect`). Elles ne sont
  pas dues à l'environnement et ne bloquent pas `npm run build`.
