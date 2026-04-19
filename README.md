# SoonWatch

Application web de gestion de watchlist cinéma et séries, avec découverte de contenu style TikTok/Tinder.

## Stack

| Couche | Technologie |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS + Framer Motion |
| State | Zustand + TanStack Query |
| Backend | Node.js + Express + TypeScript |
| Base de données | MySQL 8 + Prisma ORM |
| Auth | JWT (cookie HttpOnly) |
| Data | TMDB API |
| Infrastructure | Docker + Docker Compose |

## Fonctionnalités

- **Ma Liste** — watchlist personnelle avec drag & drop, filtres, notes, statut vu/non vu
- **Dossiers** — organisation en dossiers hiérarchiques avec couleurs et icônes
- **Découvrir** — carousel héro + rangées de films/séries par catégorie
- **Pour toi** — mode swipe style Tinder : ❤️ Like pour ajouter à la liste, ✗ Pass pour ne plus revoir le film
- **Recherche** — recherche TMDB en temps réel
- **Multi-compte** — chaque utilisateur a ses propres données complètement isolées

## Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Clé API TMDB — [obtenir gratuitement ici](https://www.themoviedb.org/settings/api)

## Installation

### 1. Cloner le projet

```bash
git clone https://github.com/Darkft28/SoonWatch.git
cd SoonWatch
```

### 2. Configurer l'environnement

```bash
cp .env.example .env
```

Ouvrir `.env` et renseigner :

```env
TMDB_API_KEY=ta_clé_tmdb
JWT_SECRET=une_chaine_secrete_longue_et_aleatoire
```

### 3. Lancer avec Docker

```bash
docker compose up -d
```

Au premier démarrage, Docker va :
1. Construire les images frontend et backend
2. Démarrer MySQL, le backend et le frontend
3. Appliquer automatiquement le schéma Prisma

### 4. Lancer la migration Prisma (première fois)

```bash
docker compose exec backend npx prisma migrate dev --name init
```

### 5. Accéder à l'application

| Service | URL |
|---|---|
| Application | http://localhost:3000 |
| API Backend | http://localhost:3001 |
| phpMyAdmin | http://localhost:8080 |

## Développement

### Lancer en mode dev (avec hot reload)

```bash
docker compose up
```

Les fichiers `frontend/src` et `backend/src` sont montés en volume — les modifications sont prises en compte automatiquement grâce au polling Vite et nodemon.

### Rebuilder après modification de dépendances

```bash
docker compose up --build
```

### Voir les logs

```bash
# Tous les services
docker compose logs -f

# Un seul service
docker compose logs -f backend
docker compose logs -f frontend
```

### Arrêter

```bash
docker compose down
```

### Arrêter et supprimer les données

```bash
docker compose down -v
```

## Structure du projet

```
SoonWatch/
├── frontend/
│   ├── src/
│   │   ├── api/          # Clients HTTP (axios)
│   │   ├── components/   # Composants React
│   │   │   ├── layout/   # Layout, Sidebar, Header
│   │   │   ├── watchlist/# Cartes, modales, filtres
│   │   │   ├── discover/ # Cartes et rangées découverte
│   │   │   └── search/   # Modal de recherche
│   │   ├── pages/        # Pages de l'app
│   │   ├── store/        # Zustand store global
│   │   ├── contexts/     # React contexts (auth)
│   │   └── types/        # Types TypeScript
│   ├── Dockerfile
│   └── vite.config.ts
├── backend/
│   ├── src/
│   │   ├── routes/       # Express routes (auth, watchlist, folders, swipe, tmdb)
│   │   └── middleware/   # Auth JWT, error handler
│   ├── prisma/
│   │   └── schema.prisma # Modèles BDD
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── .gitignore
```

## Variables d'environnement

| Variable | Description | Défaut |
|---|---|---|
| `TMDB_API_KEY` | Clé API The Movie Database | — |
| `DATABASE_URL` | URL de connexion MySQL | `mysql://root:root@mysql:3306/soonwatch` |
| `JWT_SECRET` | Secret pour signer les tokens JWT | — |
| `PORT` | Port du backend | `3001` |
| `NODE_ENV` | Environnement Node | `development` |

## API

Toutes les routes API sont protégées par JWT sauf `/api/auth/login` et `/api/auth/register`.

| Méthode | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Créer un compte |
| POST | `/api/auth/login` | Se connecter |
| POST | `/api/auth/logout` | Se déconnecter |
| GET | `/api/auth/me` | Profil utilisateur courant |
| GET | `/api/watchlist` | Récupérer la liste |
| POST | `/api/watchlist` | Ajouter un film/série |
| PATCH | `/api/watchlist/:id` | Modifier un item |
| DELETE | `/api/watchlist/:id` | Supprimer un item |
| GET | `/api/folders` | Récupérer les dossiers |
| POST | `/api/folders` | Créer un dossier |
| PATCH | `/api/folders/:id` | Modifier un dossier |
| DELETE | `/api/folders/:id` | Supprimer un dossier |
| POST | `/api/swipe` | Enregistrer un swipe (LIKED/PASSED) |
| GET | `/api/swipe/passed` | Films passés (à exclure du feed) |
| DELETE | `/api/swipe/:tmdbId/:mediaType` | Annuler un pass |

## Données

Alimenté par [The Movie Database (TMDB)](https://www.themoviedb.org/). Ce produit utilise l'API TMDB mais n'est ni approuvé ni certifié par TMDB.
