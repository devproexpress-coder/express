# 🎯 Plateforme de Gestion de Commandes Multi-Fournisseurs

## Etat actuel du repo

Le MVP de l'application a ete genere dans :

- `backend/` pour l'API NestJS + Prisma
- `frontend/` pour l'interface React + Vite

Regle metier appliquee dans le code :

- pas d'inscription publique pour les `SUPPLIER`
- pas d'inscription publique pour les `STORE`
- seul l'`ADMIN` cree les comptes fournisseur et magasin

## Vue d'ensemble

Application web complète pour gérer les commandes entre **magasins (stores)**, **fournisseurs (suppliers)** et **administrateurs (admins)**.

**Objectifs Business**: Gagner du temps ⏱️ | Réduire erreurs ❌ | Scaler facilement 📈

### 🎬 Démo du Flux

```
MAGASIN (Store)
    ↓ (consulte catalogue & crée commande)
    ├→ FOURNISSEUR 1 (reçoit, confirme, livre)
    ├→ FOURNISSEUR 2 (reçoit, confirme, livre)
    └→ FOURNISSEUR 3 (reçoit, confirme, livre)
    
ADMIN
    └→ Voit tout, contrôle, génère rapports
```

---

## 📊 Caractéristiques Principales

### Pour les Magasins (Stores)
- ✅ Consulter catalogues multi-fournisseurs
- ✅ Créer & gérer commandes
- ✅ Historique achats complet
- ✅ Dashboard avec statistiques
- ✅ Notifications en temps réel
- ✅ Paiements tracés

### Pour les Fournisseurs (Suppliers)
- ✅ Gérer produits & catalogue
- ✅ Reçevoir commandes en temps réel
- ✅ Confirmer/préparer/expédier
- ✅ Génériquer invoices automatiques
- ✅ Dashboard ventes & revenus
- ✅ Évaluations clients

### Pour les Administrateurs (Admin)
- ✅ Gérer tous les utilisateurs
- ✅ Dashboard global avec KPIs
- ✅ Rapports financiers
- ✅ Configuration système
- ✅ Audit complet des actions
- ✅ Gestion des litiges

---

## 🏗️ Architecture

```
┌─────────────────────────────────────┐
│    FRONTEND (React + TypeScript)    │
│  Dashboards | Forms | Real-time UI  │
└────────────────┬────────────────────┘
                 │ REST API + WebSockets
┌────────────────▼────────────────────┐
│   BACKEND (NestJS + TypeScript)     │
│  Auth | Orders | Products | Payments│
└────────────────┬────────────────────┘
                 │
        ┌────────┼────────┐
        ↓        ↓        ↓
    PostgreSQL  Redis  S3 Storage
```

**Stack Complet**:
- **Frontend**: React 18 + Vite + TypeScript
- **Backend**: NestJS 10+ + Prisma ORM
- **Database**: PostgreSQL 15
- **Cache**: Redis 7
- **Container**: Docker + Docker Compose

---

## 📁 Fichiers de Documentation

| Fichier | Lire quand... |
|---------|---------------|
| `README.md` | Vous découvrez le projet ← **Vous êtes ici** |
| `ARCHITECTURE.md` | Vous voulez comprendre le design technique |
| `FOLDER_STRUCTURE.md` | Vous commencez à coder |
| `INSTALLATION_GUIDE.md` | Vous configurez votre environnement |
| `NESTJS_MODULES.md` | Vous implémentez le backend |
| `PRISMA_SCHEMA.prisma` | Vous comprenez la base de données |
| `DTOS_AND_TYPES.md` | Vous validez les données |
| `IMPLEMENTATION_PATTERNS.md` | Vous cherchez des patterns réutilisables |
| `ROADMAP_AND_SUMMARY.md` | Vous planifiez l'implémentation |

---

## 🚀 Démarrage Rapide (5 minutes)

### Prérequis
```bash
# Installer les outils
- Node.js 18+
- Docker & Docker Compose (OU PostgreSQL + Redis local)
- Git
```

### Étape 1: Cloner et installer
```bash
git clone <votre-repo>
cd backend && npm install
cd ../frontend && npm install
```

### Étape 2: Configuration
```bash
# Copier .env.example en .env et remplir
cp .env.example .env
# Éditer les valeurs DATABASE_URL, JWT_SECRET, etc.
```

### Étape 3: Lancer
```bash
# Option A: Avec Docker (recommandé)
docker-compose up

# Option B: Localement
# Terminal 1 - Backend
cd backend && npm run start:dev

# Terminal 2 - Frontend  
cd frontend && npm run dev
```

### Étape 4: Accéder
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:3001
- **API Docs**: http://localhost:3001/api
- **DB UI**: http://localhost:5050 (pgAdmin)

---

## 💻 Données de Démarrage

### Comptes par défaut (après seed)
```
ADMIN
├─ Email: admin@example.com
└─ Password: admin123

SUPPLIER
├─ Email: supplier@example.com  
└─ Password: supplier123

STORE
├─ Email: store@example.com
└─ Password: store123
```

**Seed les données:**
```bash
cd backend
npx prisma db seed
```

---

## 📚 Structure des Dossiers

```
.
├── backend/                          # NestJS API
│   ├── src/
│   │   ├── auth/                     # Authentification
│   │   ├── orders/                   # Gestion commandes ⭐
│   │   ├── products/                 # Catalogue produits
│   │   ├── suppliers/                # Fournisseurs
│   │   ├── stores/                   # Magasins
│   │   ├── notifications/            # Emails & notifications
│   │   ├── analytics/                # Dashboards & rapports
│   │   └── common/                   # Shared utilities
│   ├── prisma/
│   │   ├── schema.prisma             # Modèle de données
│   │   └── migrations/               # Version control DB
│   └── test/                         # Tests unitaires
│
├── frontend/                         # React application
│   ├── src/
│   │   ├── components/               # Composants UI
│   │   ├── pages/                    # Écrans/Routes
│   │   ├── services/                 # API calls
│   │   ├── hooks/                    # Custom hooks React
│   │   ├── store/                    # State management
│   │   └── types/                    # TypeScript types
│   └── public/                       # Fichiers statiques
│
├── docker-compose.yml                # Orchestration
├── ARCHITECTURE.md
├── INSTALLATION_GUIDE.md
└── README.md
```

---

## 🗄️ Modèle de Données (Schéma Prisma)

**Entités principales:**
- `User` - Utilisateurs (3 rôles)
- `Supplier` - Fournisseurs
- `Store` - Magasins
- `Product` - Produits du catalogue
- `Order` - Commandes (cœur du système)
- `OrderItem` - Articles d'une commande
- `Payment` - Paiements
- `OrderHistory` - Audit des changements
- `SupplierRating` - Évaluations

Voir `PRISMA_SCHEMA.prisma` pour la structure complète.

---

## 🔄 Cycle de Vie d'une Commande

```
1. DRAFT              ← Magasin crée la commande
   ↓
2. SUBMITTED          ← Magasin valide et soumet
   ↓
3. CONFIRMED          ← Fournisseur accepte
   ↓
4. PREPARED           ← Fournisseur prépare
   ↓
5. SHIPPED            ← Fournisseur expédie
   ↓
6. DELIVERED          ← Livrée au magasin
   ↓
7. COMPLETED          ← Finalisée et payée

   (À tout moment avant SHIPPED)
   ↓
   REJECTED/CANCELLED  ← Rejetée ou annulée
```

---

## 🛡️ Sécurité

**Authentication**:
- JWT tokens avec refresh tokens
- Passwords hachés (bcrypt)

**Authorization**:
- RBAC (Role-Based Access Control)
- 3 rôles: ADMIN, SUPPLIER, STORE

**Protection**:
- CORS activé
- Rate limiting
- Input validation
- SQL injection prevention (Prisma)
- HTTPS en production

---

## 📊 API Endpoints Clés

### Authentication
```
POST   /api/auth/login             # Connexion
POST   /api/auth/register          # Inscription
POST   /api/auth/refresh           # Rafraîchir token
```

### Orders (Core) ⭐
```
POST   /api/orders                 # Créer
GET    /api/orders                 # Lister avec filtres
GET    /api/orders/:id             # Détail
PUT    /api/orders/:id/status      # Changer statut
POST   /api/orders/:id/cancel      # Annuler
```

### Products
```
POST   /api/products               # Créer (Supplier)
GET    /api/products               # Lister avec recherche
PUT    /api/products/:id           # Modifier (Supplier)
DELETE /api/products/:id           # Supprimer (Supplier)
```

### Analytics
```
GET    /api/analytics/dashboard    # Stats globales
GET    /api/analytics/supplier/:id # Stats fournisseur
GET    /api/analytics/store/:id    # Stats magasin
```

Voir `/api` (Swagger) pour la documentation interactive.

---

## 🧪 Testing

### Backend
```bash
npm run test              # Tests unitaires
npm run test:cov         # Couverture de code
npm run test:e2e         # Tests E2E
```

### Frontend
```bash
npm test                  # Jest tests
npm run test:watch      # Watch mode
```

**Target**: 70%+ code coverage sur le backend

---

## 📦 Déploiement

### Production Checklist
- [ ] Variables d'environnement sécurisées
- [ ] HTTPS/SSL configuré
- [ ] Database backups automatisés
- [ ] Monitoring activé (Sentry/NewRelic)
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Logs centralisés

### Options de Hosting
- **AWS**: EC2 + RDS + ElastiCache
- **DigitalOcean**: App Platform + Managed DB
- **Azure**: App Service + SQL Database
- **Heroku**: Pour prototype/MVP

---

## 📈 Performance

**Optimisations implémentées**:
- ✅ Pagination sur toutes les listes
- ✅ Indexation base de données
- ✅ Redis caching
- ✅ Compression API responses
- ✅ Frontend build optimization (Vite)

**Targets**:
- API response: < 200ms (p99)
- Page load: < 3s (FCP)
- Database queries: < 100ms

---

## 🤝 Contribution

### Workflow
1. Fork le repository
2. Créer une branche (`git checkout -b feature/ma-feature`)
3. Commit les changements (`git commit -m 'Add ma-feature'`)
4. Push sur la branche (`git push origin feature/ma-feature`)
5. Ouvrir une Pull Request

### Code Standards
- ESLint pour le linting
- Prettier pour la mise en forme
- TypeScript strict mode
- Comments en français

---

## 📞 Support

### Documentation
- 📖 Wiki interne
- 🔍 Swagger API docs (`/api`)
- 📚 Fichiers `.md` dans le repo

### Dépannage Courant

**Backend ne démarre pas?**
- Vérifier DATABASE_URL dans .env
- Vérifier PostgreSQL est running: `docker ps`
- Vérifier migrations: `npx prisma migrate deploy`

**Frontend affiche erreurs CORS?**
- Vérifier FRONTEND_URL dans backend .env
- Vérifier VITE_API_URL dans frontend .env
- Vérifier backend est accessible

**Base de données corruptée?**
```bash
# Réinitialiser (ATTENTION: supprime toutes les données)
npx prisma db push --force-reset
npx prisma db seed
```

---

## 📝 License

Ce projet est [MIT License](LICENSE) - Libre d'utilisation.

---

## 🎉 Prochaines Étapes

1. **Lire** `ARCHITECTURE.md` (15 min)
2. **Suivre** `INSTALLATION_GUIDE.md` (30 min)
3. **Explorer** le code backend dans `NESTJS_MODULES.md`
4. **Commencer à coder** en créant les modules NestJS
5. **Implémenter** le frontend React

---

## 📊 Status du Projet

```
Architecture       ████████████ 100% ✅
DB Schema          ████████████ 100% ✅
Backend Modules    ████████░░░░  80% 📋
Frontend UI        ██████░░░░░░  60% 🏗️
Tests              ███░░░░░░░░░  30% 🔄
Documentation      ████████████ 100% ✅
Deployment         ███░░░░░░░░░  30% 📦
```

---

## 💡 Tips & Tricks

### Développement Plus Rapide
```bash
# Hot reload backend
npm run start:dev

# Hot reload frontend
npm run dev

# Watch les migrations Prisma
npx prisma studio

# Voir les logs en temps réel
docker-compose logs -f backend
```

### Debugging
```bash
# Backend avec debugger Node
npm run start:debug

# Inspecter DB
npx prisma studio

# Voir logs API détaillés
export DEBUG=app:*
npm run start:dev
```

---

## 🌟 Fonctionnalités Futures

- [ ] Mobile app (React Native)
- [ ] Support multi-devise
- [ ] API marketplace ouverte
- [ ] Recommandations ML
- [ ] Gestion d'inventaire avancée
- [ ] Système d'intégrations (ERP, WMS)

---

## 📧 Questions?

Consultez les fichiers de documentation ou ouvrez une issue sur GitHub.

**Bonne chance! 🚀**

---

**Dernière mise à jour**: Mars 2026
**Version**: 1.0.0
