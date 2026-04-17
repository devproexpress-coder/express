# 🎨 Synthèse Visuelle - Plateforme de Gestion de Commandes

## 📐 Diagramme Global du Système

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENTS                                │
├────────────┬────────────────────┬────────────────────────────┤
│   STORE    │   SUPPLIER         │      ADMIN                 │
│ Dashboard  │   Dashboard        │    Dashboard               │
│ Commandes  │   Produits & CV    │    Gestion complète        │
└────┬───────┴────────┬───────────┴────────────┬───────────────┘
     │                │                        │
     └────────────────┼────────────────────────┘
                      │ JWT Auth + RBAC
         ┌────────────▼─────────────────┐
         │   API NestJS (Port 3001)    │
         │                              │
         ├────────────┬────────┬────────┤
         │ Auth       │ Orders │Payments│
         │ Users      │Products│ Reports│
         │ Suppliers  │ Stores │ Notify │
         └────────────┼────────┼────────┘
                      │
         ┌────────────┼─────────────┐
         │            │             │
    ┌────▼───┐   ┌───▼────┐   ┌──▼───┐
    │PostgreSQL  │  Redis   │   │ S3   │
    │  (DB)      │ (Cache)  │   │(IMG) │
    └───────────┘└──────────┘   └──────┘
```

## 🗄️ Structure Hiérarchique des Données

```
USER
├── Admin          → Tous les droits
├── Supplier       → Gère ses produits & commandes reçues
│   ├── Product
│   │   ├── Name, Price, SKU
│   │   ├── Images
│   │   └── Inventory
│   └── Order (reçue)
│       ├── Items
│       ├── Status [DRAFT → COMPLETED]
│       └── Payment
└── Store          → Commande auprès de fournisseurs
    ├── Order (créée)
    │   ├── Items (produits)
    │   ├── Status
    │   └── Supplier
    └── Preferences
        └── Default supplier
```

## 🔄 Cycle de Vie d'une Commande

```
┌─────────┐
│  DRAFT  │ ← Store crée (brouillon)
└────┬────┘
     │ Entrée du magasin, révision
     ↓
┌──────────────┐
│  SUBMITTED   │ ← Store envoie au fournisseur
└────┬─────────┘
     │ Fournisseur consulte
     ↓
┌──────────────┐
│  CONFIRMED   │ ← Fournisseur accepte
└────┬─────────┘
     │ Préparation
     ↓
┌──────────────┐
│  PREPARED    │ ← Prêta à expédier
└────┬─────────┘
     │ Expédition
     ↓
┌──────────────┐
│   SHIPPED    │ ← En transit
└────┬─────────┘
     │ Livraison
     ↓
┌──────────────┐
│ DELIVERED    │ ← Reçue
└────┬─────────┘
     │ Réconciliation
     ↓
┌──────────────┐
│ COMPLETED    │ ← Finalisée et payée
└──────────────┘

   ALTERNATIVES (à tout moment):
   └→ REJECTED / CANCELLED
```

## 👥 Matrice des Droits d'Accès

```
                  │ Admin │ Supplier │ Store
──────────────────┼───────┼──────────┼───────
Users             │ C/R/U/D│   R     │   R
Suppliers         │ C/R/U/D│  R/U*  │   R
Stores            │ C/R/U/D│   R    │  R/U*
Products          │   R    │ C/R/U/D│   R
  (Supplier's)    │        │         │
Orders            │ R/Report│ R/U/D │ C/R/U/D
  (as Supplier)   │        │ (siennes)│
  (as Store)      │        │         │ (siennes)
Payments          │ R/View │ R/View │ R/U
Reports/Analytics │ C/All  │ R/Own  │ R/Own
```

*Own = Seulement ses propres données

## 🗺️ Routes API Principales

```
[ Authentication ]
POST   /api/auth/login               200
POST   /api/auth/register            201
POST   /api/auth/refresh             200
POST   /api/auth/logout              204

[ Users (Admin) ]
GET    /api/users                    200
GET    /api/users/:id                200
POST   /api/users                    201
PUT    /api/users/:id                200
DELETE /api/users/:id                204

[ Suppliers ]
GET    /api/suppliers                200
GET    /api/suppliers/:id            200
POST   /api/suppliers                201
PUT    /api/suppliers/:id            200
DELETE /api/suppliers/:id            204
GET    /api/suppliers/:id/stats      200

[ Stores ]
GET    /api/stores                   200
GET    /api/stores/:id               200
POST   /api/stores                   201
PUT    /api/stores/:id               200
DELETE /api/stores/:id               204
GET    /api/stores/:id/stats         200

[ Products ]
GET    /api/products                 200 (search, filter)
GET    /api/products/:id             200
POST   /api/products                 201 (Supplier only)
PUT    /api/products/:id             200 (Supplier)
DELETE /api/products/:id             204 (Supplier)

[ Orders ⭐ CORE ]
GET    /api/orders                   200 (with filters)
GET    /api/orders/:id               200
POST   /api/orders                   201 (Store only)
PUT    /api/orders/:id               200 (Store)
PUT    /api/orders/:id/status        200 (Supplier)
POST   /api/orders/:id/cancel        204 (Store)
GET    /api/orders/:id/history       200

[ Payments ]
GET    /api/payments                 200 (filtered)
GET    /api/payments/:id             200
POST   /api/payments                 201
PUT    /api/payments/:id             200

[ Analytics ]
GET    /api/analytics/dashboard      200 (Admin)
GET    /api/analytics/suppliers      200 (Admin)
GET    /api/analytics/stores         200 (Admin)
GET    /api/analytics/my             200 (User own)
```

## 🗃️ Tables Principales (Prisma)

```
┌─────────────────────────────────────────────────┐
│               DATABASE SCHEMA                   │
├──────────────────────────────────────────────────┤

USERS (Authentification)
├─ id (PK)
├─ email (UNIQUE)
├─ password (hashed)
├─ firstName, lastName
├─ role (ADMIN, SUPPLIER, STORE)
├─ isActive
└─ timestamps

SUPPLIERS (Fournisseurs)
├─ id (PK)
├─ name (UNIQUE)
├─ email (UNIQUE)
├─ userId (FK → User)
├─ phone, address, city, zipCode, country
├─ taxId, paymentTerms, deliveryTime
├─ minOrderAmount
└─ timestamps

STORES (Magasins)
├─ id (PK)
├─ name (UNIQUE)
├─ email (UNIQUE)
├─ userId (FK → User)
├─ address, city, zipCode, country
├─ storeType, chain, creditLimit
└─ timestamps

PRODUCT_CATEGORIES
├─ id (PK)
├─ name
├─ supplierId (FK → Supplier)
└─ timestamps

PRODUCTS (Catalogue)
├─ id (PK)
├─ sku
├─ name
├─ price, promotionPrice
├─ quantity (stock)
├─ minQuantity, unit, weight
├─ supplierId (FK → Supplier)
├─ categoryId (FK → ProductCategory)
└─ timestamps

ORDERS ⭐ (Commandes)
├─ id (PK)
├─ orderNumber (UNIQUE)
├─ storeId (FK → Store)
├─ supplierId (FK → Supplier)
├─ totalAmount, discount, tax
├─ shippingCost, finalAmount
├─ status (ENUM)
├─ paymentStatus (ENUM)
├─ deliveryDate, deliveryAddress
├─ notes, cancellationReason
└─ timestamps (created, confirmed, shipped, delivered)

ORDER_ITEMS
├─ id (PK)
├─ orderId (FK → Order)
├─ productId (FK → Product)
├─ quantity, priceAtOrder
├─ lineTotal

ORDER_HISTORY
├─ id (PK)
├─ orderId (FK → Order)
├─ fromStatus, toStatus
├─ reason, changedBy

PAYMENTS
├─ id (PK)
├─ orderId (FK → Order)
├─ storeId, supplierId (FKs)
├─ amount
├─ method (BANK_TRANSFER, CREDIT_CARD, etc)
├─ status (PENDING, PAID, REFUNDED, etc)
├─ reference (cheque number, transfer ID)
└─ timestamps

SUPPLIER_RATINGS
├─ id (PK)
├─ supplierId, storeId (FKs)
├─ rating (1-5)
├─ comment
├─ quality, timeliness, communication scores

ANALYTICS
├─ DailyAnalytics (stats globales par jour)
├─ SupplierAnalytics (stats par supplier/jour)
└─ StoreAnalytics (stats par store/jour)
```

## 📊 Flux de Données

### Création de Commande

```
Store (Frontend)
    ↓
    └→ Sélectionne produits
    └→ Valide quantités (stock)
    └→ Choisit fournisseur
    └→ Ajoute notes livraison
    └→ SUBMIT
       ↓
API /api/orders (POST)
    ↓
    ├─ Validation DTOs
    ├─ Vérifier produits existent
    ├─ Vérifier stock suffisant
    ├─ Vérifier fournisseur actif
    ├─ Vérifier store actif
    ├─ Calculer totalAmount
    ├─ Créer Order (status=DRAFT)
    ├─ Créer Order Items
    └─ Retourner order + items
       ↓
Backend
    ├─ Émettre événement "ORDER_CREATED"
    ├─ Envoyer email supplier
    ├─ Envoyer email store (confirmation)
    └─ Log audit
       ↓
Suppliers (Dashboard)
    └─ Voir nouvelle commande
    └─ Confirmer / Rejeter
```

## 🔒 Sécurité (Couches)

```
Frontend
├─ Input validation (Zod)
├─ XSS prevention
├─ Secure cookies (JWT)
└─ HTTPS only

API (NestJS)
├─ JWT Authentication (middleware)
├─ RBAC Authorization (guards)
├─ Input validation (class-validator)
├─ Rate limiting
├─ CORS configuration
└─ Logging/Audit

Database (PostgreSQL)
├─ Password hashing (bcrypt)
├─ Encrypted sensitive fields
├─ Row-level security (optionnel)
└─ Connection SSL

Infrastructure
├─ Secrets management (env vars)
├─ SSH key rotation
├─ WAF rules
└─ DDoS protection
```

## ⚡ Performance (Optimisations)

```
Frontend:
├─ Lazy loading routes
├─ Code splitting (Vite)
├─ Image optimization
└─ Caching (Service Worker)

API:
├─ Indexation DB (FK, email, status)
├─ Pagination (limit 10-100)
├─ Redis caching (hot data)
├─ Query optimization
└─ Compression (gzip)

Database:
├─ Indexes on foreign keys
├─ Indexes on frequently searched fields
├─ Prepared statements
└─ Connection pooling
```

## 📦 Déploiement (Infra)

```
                    [INTERNET]
                          ↓
                  [CDN + CloudFlare]
                          ↓
    ┌───────────────────────────────────┐
    │        Load Balancer / ALB         │
    └───────────────┬─────────────────────┘
                    │
        ┌───────────┼───────────┐
        │           │           │
    ┌───▼──┐   ┌───▼──┐   ┌───▼──┐
    │  API  │   │  API  │   │  API  │ (Auto-scaling)
    │  Pod1 │   │  Pod2 │   │  Pod3 │
    └───┬──┘   └───┬──┘   └───┬──┘
        │          │          │
        └──────────┼───────────┘
                   │
        ┌──────────▼──────────┐
        │   RDS PostgreSQL    │
        │  (Multi-AZ, backup) │
        └─────────────────────┘
        
        ┌──────────────────────┐
        │   ElastiCache Redis  │
        │   (Cluster mode)     │
        └─────────────────────┘
```

## 🎯 KPIs à Suivre

```
Business:
├─ Nombre de commandes / jour
├─ Valeur moyenne commande
├─ Fournisseurs actifs
├─ Magasins actifs
└─ Taux de satisfaction

Technical:
├─ API response time (p99 < 200ms)
├─ Error rate (< 0.5%)
├─ Uptime (99.5% SLA)
├─ Database query time (< 100ms p95)
├─ Cache hit ratio (> 80%)
└─ Code coverage (> 70%)
```

## 🗓️ Timeline Recommandée

```
Semaine 1   ████ Setup & Architecture        [Foundation]
Semaine 2   ████ Auth & Users                [Core Features]
Semaine 3   ████ Products & Suppliers        [Catalog]
Semaine 4   ████████ Orders (MVP)            ⭐ Critical
Semaine 5   ████ Payments & Notifications     [Support]
Semaine 6   ████ Analytics & Dashboards      [Insights]
Semaine 7   ████ Frontend Completion         [UI/UX]
Semaine 8   ████ Testing & Bug Fixes         [Quality]
Semaine 9   ██ CI/CD & Deployment            [Release]
Semaine 10  ████ Production & Monitoring      [Go-Live]

Charge estimée: 40-50 heures/semaine (équipe de 3)
Total: ~12 semaines = 3 mois
```

---

**Visualisation complète créée ✅**

Pour plus de détails, consultez les fichiers de documentation spécifiques.
