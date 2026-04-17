# Structure des Dossiers - Plateforme de Gestion de Commandes

## Backend (NestJS) - /backend

```
backend/
├── src/
│   ├── app.module.ts                 # Module racine
│   ├── main.ts                       # Point d'entrée
│   │
│   ├── config/                       # Configuration
│   │   ├── database.config.ts
│   │   ├── jwt.config.ts
│   │   ├── mail.config.ts
│   │   └── environment.ts
│   │
│   ├── auth/                         # Module Authentification
│   │   ├── auth.module.ts
│   │   ├── auth.service.ts
│   │   ├── auth.controller.ts
│   │   ├── strategies/
│   │   │   ├── jwt.strategy.ts
│   │   │   └── local.strategy.ts
│   │   ├── guards/
│   │   │   ├── jwt.guard.ts
│   │   │   └── roles.guard.ts
│   │   ├── decorators/
│   │   │   ├── current-user.decorator.ts
│   │   │   └── roles.decorator.ts
│   │   ├── dtos/
│   │   │   ├── login.dto.ts
│   │   │   ├── register.dto.ts
│   │   │   └── token-response.dto.ts
│   │   └── interfaces/
│   │       └── jwt-payload.interface.ts
│   │
│   ├── users/                        # Module Utilisateurs
│   │   ├── users.module.ts
│   │   ├── users.service.ts
│   │   ├── users.controller.ts
│   │   ├── dtos/
│   │   │   ├── create-user.dto.ts
│   │   │   ├── update-user.dto.ts
│   │   │   └── user-response.dto.ts
│   │   └── entities/
│   │       └── user.entity.ts
│   │
│   ├── suppliers/                    # Module Fournisseurs
│   │   ├── suppliers.module.ts
│   │   ├── suppliers.service.ts
│   │   ├── suppliers.controller.ts
│   │   ├── dtos/
│   │   │   ├── create-supplier.dto.ts
│   │   │   ├── update-supplier.dto.ts
│   │   │   └── supplier-response.dto.ts
│   │   └── entities/
│   │       └── supplier.entity.ts
│   │
│   ├── stores/                       # Module Magasins
│   │   ├── stores.module.ts
│   │   ├── stores.service.ts
│   │   ├── stores.controller.ts
│   │   ├── dtos/
│   │   │   ├── create-store.dto.ts
│   │   │   ├── update-store.dto.ts
│   │   │   └── store-response.dto.ts
│   │   └── entities/
│   │       └── store.entity.ts
│   │
│   ├── products/                     # Module Produits
│   │   ├── products.module.ts
│   │   ├── products.service.ts
│   │   ├── products.controller.ts
│   │   ├── dtos/
│   │   │   ├── create-product.dto.ts
│   │   │   ├── update-product.dto.ts
│   │   │   ├── product-response.dto.ts
│   │   │   └── product-filter.dto.ts
│   │   ├── entities/
│   │   │   └── product.entity.ts
│   │   └── services/
│   │       └── product-search.service.ts
│   │
│   ├── orders/                       # Module Commandes (Core)
│   │   ├── orders.module.ts
│   │   ├── orders.service.ts
│   │   ├── orders.controller.ts
│   │   ├── dtos/
│   │   │   ├── create-order.dto.ts
│   │   │   ├── update-order-status.dto.ts
│   │   │   ├── order-response.dto.ts
│   │   │   ├── order-filter.dto.ts
│   │   │   └── order-item.dto.ts
│   │   ├── entities/
│   │   │   ├── order.entity.ts
│   │   │   └── order-item.entity.ts
│   │   ├── services/
│   │   │   ├── order-status.service.ts
│   │   │   └── order-validation.service.ts
│   │   └── constants/
│   │       └── order-statuses.ts
│   │
│   ├── notifications/                # Module Notifications
│   │   ├── notifications.module.ts
│   │   ├── email/
│   │   │   ├── email.service.ts
│   │   │   └── templates/
│   │   │       ├── order-confirmed.template.ts
│   │   │       ├── order-shipped.template.ts
│   │   │       └── welcome.template.ts
│   │   └── in-app/
│   │       └── in-app.service.ts
│   │
│   ├── analytics/                    # Module Analytics
│   │   ├── analytics.module.ts
│   │   ├── analytics.service.ts
│   │   ├── analytics.controller.ts
│   │   ├── dtos/
│   │   │   └── analytics-report.dto.ts
│   │   └── workers/
│   │       └── analytics-aggregator.ts
│   │
│   ├── common/                       # Utilitaires partagés
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts
│   │   ├── interceptors/
│   │   │   ├── logging.interceptor.ts
│   │   │   └── transform.interceptor.ts
│   │   ├── pipes/
│   │   │   └── validation.pipe.ts
│   │   ├── guards/
│   │   │   └── api-key.guard.ts
│   │   ├── decorators/
│   │   │   └── api-response.decorator.ts
│   │   ├── utils/
│   │   │   ├── hash.util.ts
│   │   │   ├── date.util.ts
│   │   │   └── validators.util.ts
│   │   └── constants/
│   │       ├── app.constants.ts
│   │       └── error-codes.ts
│   │
│   ├── database/                     # Prisma & Migrations
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   └── seeds/
│   │       └── seed.ts
│   │
│   └── queue/                        # Bull Queues (async jobs)
│       ├── email.queue.ts
│       ├── analytics.queue.ts
│       └── export.queue.ts
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── test/
│   ├── auth.service.spec.ts
│   ├── orders.service.spec.ts
│   └── ...
│
├── docker/
│   └── Dockerfile
│
├── .env.example
├── .env.local (non-versionné)
├──.env.production (non-versionné)
├── .eslintrc.js
├── .prettierrc
├── nest-cli.json
├── tsconfig.json
├── tsconfig.build.json
├── package.json
├── package-lock.json
└── README.md
```

## Frontend (React) - /frontend

```
frontend/
├── src/
│   ├── main.tsx                      # Point d'entrée
│   ├── App.tsx
│   ├── index.css
│   │
│   ├── components/                   # Composants réutilisables
│   │   ├── common/
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Loading.tsx
│   │   │   ├── ErrorBoundary.tsx
│   │   │   └── NotFound.tsx
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx
│   │   │   ├── RegisterForm.tsx
│   │   │   └── ProtectedRoute.tsx
│   │   ├── orders/
│   │   │   ├── OrderList.tsx
│   │   │   ├── OrderCard.tsx
│   │   │   ├── OrderDetail.tsx
│   │   │   ├── OrderForm.tsx
│   │   │   └── OrderStatusBadge.tsx
│   │   ├── products/
│   │   │   ├── ProductList.tsx
│   │   │   ├── ProductCard.tsx
│   │   │   ├── ProductForm.tsx
│   │   │   └── ProductFilter.tsx
│   │   └── dashboard/
│   │       ├── StatCard.tsx
│   │       ├── ChartCard.tsx
│   │       ├── RevenueChart.tsx
│   │       └── OrdersChart.tsx
│   │
│   ├── pages/                        # Pages (routes)
│   │   ├── auth/
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   └── ForgotPassword.tsx
│   │   ├── admin/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── UsersManagement.tsx
│   │   │   ├── SuppliersManagement.tsx
│   │   │   ├── StoresManagement.tsx
│   │   │   └── Analytics.tsx
│   │   ├── supplier/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Products.tsx
│   │   │   ├── Orders.tsx
│   │   │   └── Inventory.tsx
│   │   ├── store/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Catalog.tsx
│   │   │   ├── Orders.tsx
│   │   │   ├── OrderCreate.tsx
│   │   │   └── OrderHistory.tsx
│   │   └── profile/
│   │       └── Profile.tsx
│   │
│   ├── context/                      # Context API / Redux
│   │   ├── AuthContext.tsx
│   │   ├── NotificationContext.tsx
│   │   └── ...
│   │
│   ├── hooks/                        # Custom hooks
│   │   ├── useAuth.ts
│   │   ├── useUser.ts
│   │   ├── useOrders.ts
│   │   ├── useProducts.ts
│   │   ├── useFetch.ts
│   │   └── useNotification.ts
│   │
│   ├── services/                     # Services API
│   │   ├── api.ts                    # Instance axios
│   │   ├── authService.ts
│   │   ├── orderService.ts
│   │   ├── productService.ts
│   │   ├── supplierService.ts
│   │   ├── storeService.ts
│   │   ├── userService.ts
│   │   └── analyticsService.ts
│   │
│   ├── store/                        # Redux / Zustand
│   │   ├── authSlice.ts
│   │   ├── ordersSlice.ts
│   │   ├── productsSlice.ts
│   │   ├── notificationsSlice.ts
│   │   └── store.ts
│   │
│   ├── types/                        # TypeScript types
│   │   ├── auth.types.ts
│   │   ├── order.types.ts
│   │   ├── product.types.ts
│   │   ├── user.types.ts
│   │   └── api.types.ts
│   │
│   ├── utils/                        # Utilitaires
│   │   ├── storage.ts
│   │   ├── formatters.ts
│   │   ├── validators.ts
│   │   ├── dates.ts
│   │   └── constants.ts
│   │
│   ├── styles/                       # Styles globaux
│   │   ├── global.css
│   │   ├── variables.css
│   │   └── themes.css
│   │
│   └── constants/
│       ├── apiEndpoints.ts
│       ├── app.constants.ts
│       └── errors.ts
│
├── public/
│   ├── logo.svg
│   ├── favicon.ico
│   └── images/
│
├── __tests__/
│   ├── components/
│   ├── hooks/
│   ├── services/
│   └── utils/
│
├── .env.example
├── .env.local (non-versionné)
├── .eslintrc.cjs
├── .prettierrc
├── vite.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── package.json
├── package-lock.json
└── README.md
```

## Racine du Projet - /

```
/
├── backend/                          # Application NestJS
├── frontend/                         # Application React
├── docker-compose.yml                # Orchestration conteneurs
├── .gitignore
├── .env.example
├── README.md
├── ARCHITECTURE.md
├── INSTALLATION.md
├── API_DOCUMENTATION.md
└── DEPLOYMENT.md
```
