# Architecture Technique - Plateforme de Gestion de Commandes Multi-Fournisseurs

## 1. Vue Globale de l'Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENTS (FRONTEND)                      │
│         React SPA (Store, Supplier, Admin Dashboards)       │
└────────────────────┬────────────────────────────────────────┘
                     │ HTTPS / REST API / WebSockets
┌────────────────────▼────────────────────────────────────────┐
│                   API GATEWAY / AUTH                        │
│  JWT Token Validation | Rate Limiting | CORS | Logging     │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│              BACKEND (NestJS Microservices)                 │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Modules:                                            │  │
│  │  • Auth Service (JWT, Roles, Permissions)          │  │
│  │  • Users Service (Gestion des utilisateurs)        │  │
│  │  • Products Service (Catalogue produits)           │  │
│  │  • Orders Service (Gestion des commandes)          │  │
│  │  • Suppliers Service (Gestion fournisseurs)        │  │
│  │  • Stores Service (Gestion magasins)               │  │
│  │  • Notifications Service (Email, SMS, Push)        │  │
│  │  • Analytics Service (Dashboard Data)              │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────┬────────────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
┌───────▼──┐  ┌──────▼──┐  ┌─────▼──────┐
│ PostgreSQL│  │  Redis  │  │   Storage  │
│  (Prisma) │  │ (Cache) │  │   (S3/etc) │
└───────────┘  └─────────┘  └────────────┘
```

## 2. Pile Technologique Détaillée

### Frontend (React)
- **Framework**: React 18 + TypeScript
- **État**: Redux Toolkit / Zustand
- **Styling**: Tailwind CSS + shadcn/ui
- **HTTP Client**: Axios / React Query
- **Forms**: React Hook Form + Zod
- **Tables**: TanStack Table
- **Charts**: Recharts / Chart.js
- **Build**: Vite

### Backend (NestJS)
- **Framework**: NestJS 10+
- **ORM**: Prisma
- **Authentification**: Passport.js + JWT
- **Validation**: class-validator
- **Logging**: Winston
- **Caching**: Redis
- **Queue**: Bull/BullMQ
- **Upload**: Multer + AWS S3
- **Documentation**: Swagger/OpenAPI

### Base de Données
- **SGBD**: PostgreSQL 14+
- **ORM**: Prisma (avec migrations)
- **Cache**: Redis
- **Backup**: Auto-backups hebdomadaires

## 3. Architecture des Rôles et Permissions

```
ADMIN
├── Gestion des utilisateurs
├── Gestion des fournisseurs
├── Gestion des magasins
├── Dashboard analytics
├── Configuration système
└── Rapports financiers

FOURNISSEUR (SUPPLIER)
├── Gérer son catalogue produits
├── Voir commandes reçues
├── Mettre à jour statut commandes
├── Gestion de l'inventaire
├── Rapports de ventes
└── Gestion des livraisons

MAGASIN (STORE)
├── Consulter catalogue fournisseurs
├── Créer/modifier/annuler commandes
├── Voir l'état des commandes
├── Historique commandes
├── Rapports d'achats
└── Notifications
```

## 4. Flux de Données Clé

### Commande (Order) - Cycle de Vie
```
DRAFT → SUBMITTED → CONFIRMED → PREPARED → SHIPPED → DELIVERED → COMPLETED
                         ↓
                    REJECTED (à tout moment avant SHIPPED)
                         ↓
                     CANCELLED
```

### Notifications
- ✉️ Email: Nouvel utilisateur, confirmation commande, changements statut
- 🔔 In-app: Alertes temps réel via WebSockets
- 💬 SMS: Alertes critiques (optionnel)

## 5. Sécurité

- **Authentification**: JWT avec refresh tokens
- **Autorisation**: RBAC (Role-Based Access Control)
- **Chiffrement**: Mot de passe (bcrypt), données sensibles
- **Protection API**: Rate limiting, CORS, CSRF tokens
- **Audit**: Logging des actions critiques
- **HTTPS**: Certificats SSL/TLS
- **Secrets**: Variables d'environnement, Vault

## 6. Performance

- **Caching**: Redis (sessions, données fréquentes)
- **Pagination**: Implémentation pour listes
- **Indexation DB**: Indexes sur foreign keys, emails, statuts
- **CDN**: Ressources statiques
- **Compression**: Gzip API responses

## 7. Stack Déploiement (Docker)

```docker-compose
- Frontend (Node.js)
- Backend (Node.js - NestJS)
- PostgreSQL
- Redis
- Nginx (reverse proxy)
- pgAdmin (optionnel, développement)
```

## 8. Variables d'Environnement Clés

```
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/orders_db

# JWT
JWT_SECRET=your_secret_key
JWT_EXPIRATION=7d
JWT_REFRESH_EXPIRATION=30d

# Redis
REDIS_URL=redis://localhost:6379

# Service de Mail
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your_email
MAIL_PASS=your_password

# AWS S3 (optionnel)
AWS_ACCESS_KEY=
AWS_SECRET_KEY=
AWS_BUCKET=

# URLs
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:3001

# Node
NODE_ENV=development
```
