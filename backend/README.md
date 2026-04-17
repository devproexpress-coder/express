# Backend

API NestJS pour la plateforme de gestion de commandes.

## Modules inclus

- `auth`: login, refresh, profil courant
- `users`: gestion admin des comptes
- `suppliers`: creation admin-only des fournisseurs
- `stores`: creation admin-only des magasins
- `products`: catalogue fournisseur
- `orders`: workflow de commandes
- `analytics`: dashboard admin et perso

## Regle metier

Il n'y a pas d'inscription publique pour les comptes `SUPPLIER` et `STORE`.
Ces comptes sont crees uniquement via les endpoints admin:

- `POST /api/suppliers`
- `POST /api/stores`

## Demarrage

1. Copier `backend/.env.example` vers `backend/.env`
2. Installer les dependances
3. Executer `prisma generate`, puis `prisma migrate dev`
4. Lancer `npm run db:seed`
5. Lancer `npm run start:dev`
