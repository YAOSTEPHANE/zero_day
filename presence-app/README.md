# PresenceHub - Application de Gestion de Présence

Application web moderne de gestion de présence pour une agence de marketing digital.

## Fonctionnalités

- **Tableau de bord** : Vue d'ensemble avec statistiques en temps réel (taux de présence, graphiques par département)
- **Gestion des employés** : Ajouter, modifier, supprimer des employés avec recherche et filtres par département
- **Pointage quotidien** : Check-in / check-out rapide, navigation par date, marquage par statut (présent, retard, absent, congé)
- **Historique & Rapports** : Consultation de l'historique avec filtres avancés et export CSV
- **Départements** : Gestion des départements de l'agence (SEO, Content, Social Media, PPC, Design, Dev, Analytics, Direction)

## Stack technique

- **Framework** : Next.js 16 (App Router)
- **Langage** : TypeScript
- **UI** : Tailwind CSS + Lucide Icons
- **Base de données** : SQLite via Prisma ORM
- **Runtime** : Node.js 22

## Installation

```bash
# Installer les dépendances
npm install

# Créer la base de données et appliquer les migrations
npx prisma migrate dev

# (Optionnel) Remplir la base avec des données de test
npx tsx prisma/seed.ts

# Lancer le serveur de développement
npm run dev
```

L'application sera accessible sur [http://localhost:3000](http://localhost:3000).

## Scripts disponibles

| Commande | Description |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Serveur de production |
| `npm run lint` | Vérification ESLint |
| `npm run db:migrate` | Appliquer les migrations Prisma |
| `npm run db:seed` | Remplir la base de données |
| `npm run db:studio` | Interface Prisma Studio |

## Structure du projet

```
presence-app/
├── prisma/
│   ├── schema.prisma       # Schéma de la base de données
│   ├── seed.ts             # Script de peuplement
│   └── migrations/         # Migrations SQL
├── src/
│   ├── app/
│   │   ├── page.tsx            # Dashboard
│   │   ├── employees/page.tsx  # Gestion des employés
│   │   ├── attendance/page.tsx # Pointage quotidien
│   │   ├── history/page.tsx    # Historique de présence
│   │   ├── departments/page.tsx# Gestion des départements
│   │   └── api/                # Routes API REST
│   ├── components/
│   │   └── Sidebar.tsx         # Navigation latérale
│   └── lib/
│       └── prisma.ts           # Client Prisma singleton
└── package.json
```
