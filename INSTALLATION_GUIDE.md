# Guide de Démarrage - Plateforme de Gestion de Commandes

## Phase 1: Configuration Initiale du Projet

### 1.1 Structure du Projet

```bash
# Créer les répertoires principaux
mkdir -p backend frontend docker

# Initialiser Git
cd /path/to/project
git init
```

### 1.2 Configuration Backend (NestJS)

#### Créer le projet NestJS
```bash
npm i -g @nestjs/cli
nest new backend
cd backend
```

#### Installer les dépendances essentielles
```bash
npm install @nestjs/config @nestjs/jwt @nestjs/passport passport passport-jwt passport-local \
  @prisma/client prisma bcrypt class-validator class-transformer \
  @nestjs/swagger swagger-ui-express \
  @nestjs/bull bull redis ioredis \
  @nestjs/mailer nodemailer \
  winston winston-daily-rotate-file \
  dotenv

npm install --save-dev @types/bcrypt @types/express
```

#### Initialiser Prisma
```bash
npx prisma init

# Éditer .env et ajouter la connexion PostgreSQL
# DATABASE_URL="postgresql://user:password@localhost:5432/orders_db"

# Créer la migration initiale
npx prisma migrate dev --name init
```

#### package.json Backend
```json
{
  "name": "orders-platform-backend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "prebuild": "rimraf dist",
    "build": "nest build",
    "format": "prettier --write \"src/**/*.ts\" \"test/**/*.ts\"",
    "start": "nest start",
    "start:dev": "nest start --watch",
    "start:debug": "nest start --debug --watch",
    "start:prod": "node dist/main",
    "lint": "eslint \"{src,apps,libs,test}/**/*.ts\" --fix",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:cov": "jest --coverage",
    "test:debug": "node --inspect-brk -r tsconfig-paths/register -r ts-node/register node_modules/.bin/jest --runInBand",
    "test:e2e": "jest --config ./test/jest-e2e.json",
    "db:migrate": "prisma migrate dev",
    "db:migrate:prod": "prisma migrate deploy",
    "db:seed": "ts-node prisma/seeds/seed.ts",
    "db:studio": "prisma studio"
  },
  "dependencies": {
    "@nestjs/bull": "^10.0.0",
    "@nestjs/common": "^10.0.0",
    "@nestjs/config": "^3.0.0",
    "@nestjs/core": "^10.0.0",
    "@nestjs/jwt": "^11.0.0",
    "@nestjs/mailer": "^1.6.1",
    "@nestjs/passport": "^10.0.0",
    "@nestjs/platform-express": "^10.0.0",
    "@nestjs/swagger": "^7.0.0",
    "@prisma/client": "^5.0.0",
    "bcrypt": "^5.1.0",
    "bull": "^4.11.0",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.0",
    "dotenv": "^16.0.3",
    "ioredis": "^5.3.0",
    "nodemailer": "^6.9.0",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.1",
    "passport-local": "^1.0.0",
    "redis": "^4.6.0",
    "reflect-metadata": "^0.1.13",
    "rimraf": "^5.0.0",
    "rxjs": "^7.8.0",
    "swagger-ui-express": "^5.0.0",
    "winston": "^3.11.0",
    "winston-daily-rotate-file": "^4.7.0"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.0.0",
    "@nestjs/schematics": "^10.0.0",
    "@nestjs/testing": "^10.0.0",
    "@types/bcrypt": "^5.0.0",
    "@types/express": "^4.17.13",
    "@types/jest": "^29.2.4",
    "@types/node": "^20.0.0",
    "@types/supertest": "^2.0.12",
    "@typescript-eslint/eslint-plugin": "^6.0.0",
    "@typescript-eslint/parser": "^6.0.0",
    "eslint": "^8.0.0",
    "jest": "^29.5.0",
    "prettier": "^3.0.0",
    "prisma": "^5.0.0",
    "source-map-support": "^0.5.20",
    "supertest": "^6.3.3",
    "ts-jest": "^29.1.0",
    "ts-loader": "^9.4.0",
    "ts-node": "^10.9.0",
    "tsconfig-paths": "^4.2.0",
    "typescript": "^5.0.0"
  }
}
```

### 1.3 Configuration Frontend (React + Vite)

#### Créer le projet React
```bash
npm create vite@latest frontend -- --template react-ts
cd frontend
```

#### Installer les dépendances
```bash
npm install axios react-router-dom zustand react-query \
  react-hook-form zod @hookform/resolvers \
  tailwindcss postcss autoprefixer @shadcn/ui \
  recharts date-fns clsx

npm install --save-dev @types/react @types/react-dom \
  @typescript-eslint/eslint-plugin @typescript-eslint/parser \
  eslint eslint-plugin-react-hooks

# Configurer Tailwind
npx tailwindcss init -p
```

#### package.json Frontend
```json
{
  "name": "orders-platform-frontend",
  "type": "module",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "preview": "vite preview",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "@hookform/resolvers": "^3.3.0",
    "@shadcn/ui": "^0.8.0",
    "axios": "^1.5.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "date-fns": "^2.30.0",
    "lucide-react": "^0.263.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-hook-form": "^7.49.0",
    "react-query": "^3.39.0",
    "react-router-dom": "^6.18.0",
    "recharts": "^2.10.0",
    "tailwind-merge": "^2.2.0",
    "tailwindcss-animate": "^1.0.6",
    "zod": "^3.22.0",
    "zustand": "^4.4.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@typescript-eslint/eslint-plugin": "^6.10.0",
    "@typescript-eslint/parser": "^6.10.0",
    "@vitejs/plugin-react": "^4.2.0",
    "autoprefixer": "^10.4.16",
    "eslint": "^8.53.0",
    "eslint-plugin-react-hooks": "^4.6.0",
    "postcss": "^8.4.31",
    "tailwindcss": "^3.3.6",
    "typescript": "^5.2.0",
    "vite": "^5.0.0"
  }
}
```

## Phase 2: Configuration Docker

### Dockerfile Backend
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

EXPOSE 3001

CMD ["npm", "run", "start:prod"]
```

### Dockerfile Frontend
```dockerfile
FROM node:18-alpine as builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### docker-compose.yml
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: orders_postgres
    environment:
      POSTGRES_DB: ${DB_NAME:-orders_db}
      POSTGRES_USER: ${DB_USER:-orders_user}
      POSTGRES_PASSWORD: ${DB_PASSWORD:-orders_password}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - orders_network

  redis:
    image: redis:7-alpine
    container_name: orders_redis
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - orders_network

  backend:
    build:
      context: ./backend
      dockerfile: docker/Dockerfile
    container_name: orders_backend
    environment:
      NODE_ENV: development
      DATABASE_URL: postgresql://${DB_USER:-orders_user}:${DB_PASSWORD:-orders_password}@postgres:5432/${DB_NAME:-orders_db}
      REDIS_URL: redis://redis:6379
      JWT_SECRET: ${JWT_SECRET:-your_secret_key}
    ports:
      - "3001:3001"
    depends_on:
      - postgres
      - redis
    volumes:
      - ./backend:/app
      - /app/node_modules
    networks:
      - orders_network
    command: npm run start:dev

  frontend:
    build:
      context: ./frontend
      dockerfile: docker/Dockerfile
    container_name: orders_frontend
    environment:
      VITE_API_URL: http://localhost:3001
    ports:
      - "3000:80"
    depends_on:
      - backend
    networks:
      - orders_network

  pgadmin:
    image: dpage/pgadmin4:latest
    container_name: orders_pgadmin
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@example.com
      PGADMIN_DEFAULT_PASSWORD: admin
    ports:
      - "5050:80"
    depends_on:
      - postgres
    networks:
      - orders_network

volumes:
  postgres_data:
  redis_data:

networks:
  orders_network:
    driver: bridge
```

### .env.example
```env
# Database
DATABASE_URL=postgresql://orders_user:orders_password@localhost:5432/orders_db
DB_HOST=localhost
DB_PORT=5432
DB_NAME=orders_db
DB_USER=orders_user
DB_PASSWORD=orders_password

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRATION=7d
JWT_REFRESH_EXPIRATION=30d

# Email
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your_email@gmail.com
MAIL_PASS=your_app_password
MAIL_FROM=noreply@orders-platform.com

# Frontend
FRONTEND_URL=http://localhost:3000

# Backend
BACKEND_URL=http://localhost:3001

# Environment
NODE_ENV=development
PORT=3001
```

## Phase 3: Démarrage du Projet

### Démarrage avec Docker Compose
```bash
# Créer les fichiers .env
cp .env.example .env

# Lancer tous les services
docker-compose up -d

# Attendre que PostgreSQL soit prêt, puis créer la schema
docker-compose exec backend npx prisma migrate dev --name init

# Voir les logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Accès
# Frontend: http://localhost:3000
# Backend/API: http://localhost:3001
# PgAdmin: http://localhost:5050 (admin@example.com / admin)
# Redis: localhost:6379
# Swagger API Docs: http://localhost:3001/api
```

### Démarrage Local (Sans Docker)

#### Terminal 1: PostgreSQL & Redis
```bash
# Si vous avez Docker installé mais pas docker-compose
docker run -d --name postgres -e POSTGRES_PASSWORD=orders_password -p 5432:5432 postgres:15-alpine
docker run -d --name redis -p 6379:6379 redis:7-alpine
```

#### Terminal 2: Backend
```bash
cd backend
npm install
npx prisma migrate dev --name init
npm run start:dev
```

#### Terminal 3: Frontend
```bash
cd frontend
npm install
npm run dev
```

## Phase 4: Vérification de l'Installation

### Vérifier Backend
```bash
# Test de l'API
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Swagger Docs
open http://localhost:3001/api
```

### Vérifier Frontend
```bash
# Open in browser
open http://localhost:3000
```

## Phase 5: Prochaines Étapes

1. **Implémenter les Modules NestJS**: Auth, Users, Products, Orders, Suppliers, Stores
2. **Développer les Pages React**: Auth, Dashboards (Admin/Supplier/Store)
3. **Intégrer les Notifications**: Email, In-App notifications
4. **Ajouter les Tests**: Unit & E2E tests
5. **Configuration CI/CD**: GitHub Actions ou GitLab CI
6. **Déploiement**: AWS/Azure/DigitalOcean avec Docker

## Structure Recommandée pour Git

```
.gitignore
├── node_modules/
├── dist/
├── .env (local)
├── .env.production (versionnée, sans secrets)
└── .DS_Store (macOS)
```

## Commandes Utiles

```bash
# Prisma
npx prisma migrate dev --name <name>    # Créer migration
npx prisma migrate deploy               # Appliquer en prod
npx prisma studio                       # Ouvrir UI Prisma

# NestJS
nest generate module <name>             # Générer module
nest generate service <name>            # Générer service
nest generate controller <name>         # Générer controller

# Docker
docker-compose down -v                  # Supprimer tout (y compris volumes)
docker-compose restart                  # Redémarrer les services
```
