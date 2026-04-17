# Configuration Exemples - Fichiers de Configuration

Ce fichier contient les configurations de base pour bien démarrer le projet.

## 1. .env.development (Backend)

```env
# Environment
NODE_ENV=development
PORT=3001

# Database - PostgreSQL
DATABASE_URL="postgresql://orders_user:orders_password@localhost:5432/orders_db"
DB_HOST=localhost
DB_PORT=5432
DB_NAME=orders_db
DB_USER=orders_user
DB_PASSWORD=orders_password

# Redis
REDIS_URL=redis://localhost:6379

# JWT Configuration
JWT_SECRET=your_development_secret_key_change_this_in_production_at_least_32_chars
JWT_EXPIRATION=7d
JWT_REFRESH_EXPIRATION=30d

# Email Configuration (Gmail SMTP)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your-email@gmail.com
MAIL_PASS=your-app-specific-password
MAIL_FROM=noreply@orders-platform.com
MAIL_SECURE=false

# Frontend URL (pour CORS & redirects)
FRONTEND_URL=http://localhost:3000

# Logging
LOG_LEVEL=debug

# API Configuration
API_PREFIX=api
ENABLE_SWAGGER=true
SWAGGER_PATH=api

# S3 / Cloud Storage (optionnel)
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=orders-platform-bucket

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## 2. .env.production (Backend)

```env
# Environment
NODE_ENV=production
PORT=3001

# Database - PostgreSQL (RDS ou Managed Service)
DATABASE_URL="postgresql://orders_user:secure_password_here@orders-db.xxx.amazonaws.com:5432/orders_db"
DB_HOST=orders-db.xxx.amazonaws.com
DB_PORT=5432
DB_NAME=orders_db
DB_USER=orders_user
DB_PASSWORD=secure_password_here

# Redis (ElastiCache ou Managed Service)
REDIS_URL=redis://:redis_password@orders-redis.xxx.amazon.com:6379

# JWT Configuration
JWT_SECRET=generate_a_secure_long_random_string_here_at_least_64_chars
JWT_EXPIRATION=7d
JWT_REFRESH_EXPIRATION=30d

# Email Configuration (Production SMTP)
MAIL_HOST=smtp.sendgrid.net
MAIL_PORT=587
MAIL_USER=apikey
MAIL_PASS=SG.your_sendgrid_api_key_here
MAIL_FROM=orders@yourdomain.com
MAIL_SECURE=true

# Frontend URL (production domain)
FRONTEND_URL=https://www.yourdomain.com

# Logging
LOG_LEVEL=info

# API Configuration
API_PREFIX=api
ENABLE_SWAGGER=false
SWAGGER_PATH=api

# S3 / Cloud Storage
AWS_ACCESS_KEY_ID=production_access_key
AWS_SECRET_ACCESS_KEY=production_secret_key
AWS_REGION=eu-west-1
AWS_S3_BUCKET=orders-platform-prod

# Rate Limiting (plus strict en prod)
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=50

# Monitoring
SENTRY_DSN=https://your_sentry_key@sentry.io/project_id
```

## 3. .env.test (Backend - Tests)

```env
NODE_ENV=test
PORT=3002

# Test Database (séparée pour ne pas perdre de données)
DATABASE_URL="postgresql://orders_user:orders_password@localhost:5432/orders_test_db"

# Redis test
REDIS_URL=redis://localhost:6379/1

# JWT test secrets
JWT_SECRET=test_secret_key_for_testing_only
JWT_EXPIRATION=1h
JWT_REFRESH_EXPIRATION=1d

# Email (désactivé en test)
MAIL_HOST=test
MAIL_PORT=1234
MAIL_USER=test
MAIL_PASS=test

# Frontend
FRONTEND_URL=http://localhost:3000

# Logging
LOG_LEVEL=error

# API
API_PREFIX=api
ENABLE_SWAGGER=false
```

## 4. Frontend - .env.development

```env
# API Endpoint
VITE_API_URL=http://localhost:3001
VITE_API_TIMEOUT=10000

# Environment
VITE_ENV=development

# Debug
VITE_DEBUG=true
VITE_LOG_LEVEL=debug
```

## 5. Frontend - .env.production

```env
# API Endpoint (production)
VITE_API_URL=https://api.yourdomain.com
VITE_API_TIMEOUT=30000

# Environment
VITE_ENV=production

# Debug
VITE_DEBUG=false
VITE_LOG_LEVEL=error
```

## 6. Docker - .env.docker

```env
# Pour docker-compose up
DB_NAME=orders_db
DB_USER=orders_user
DB_PASSWORD=orders_password_secure_change_this
JWT_SECRET=your_jwt_secret_change_this_in_production
REDIS_PASSWORD=redis_password_secure_change_this
POSTGRES_PASSWORD=postgres_password_secure_change_this
```

## 7. Configuration NestJS - config.module.ts

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import * as Joi from 'joi';

@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
      validationSchema: Joi.object({
        // Environment
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test')
          .required(),
        PORT: Joi.number().default(3001),

        // Database
        DATABASE_URL: Joi.string().required(),
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().default(5432),
        DB_NAME: Joi.string().required(),
        DB_USER: Joi.string().required(),
        DB_PASSWORD: Joi.string().required(),

        // Redis
        REDIS_URL: Joi.string().required(),

        // JWT
        JWT_SECRET: Joi.string().min(32).required(),
        JWT_EXPIRATION: Joi.string().default('7d'),
        JWT_REFRESH_EXPIRATION: Joi.string().default('30d'),

        // Email
        MAIL_HOST: Joi.string().required(),
        MAIL_PORT: Joi.number().required(),
        MAIL_USER: Joi.string().required(),
        MAIL_PASS: Joi.string().required(),
        MAIL_FROM: Joi.string().required(),
        MAIL_SECURE: Joi.boolean().default(false),

        // URLs
        FRONTEND_URL: Joi.string().uri().required(),
        API_PREFIX: Joi.string().default('api'),

        // Logging
        LOG_LEVEL: Joi.string()
          .valid('debug', 'info', 'warn', 'error')
          .default('info'),

        // API
        ENABLE_SWAGGER: Joi.boolean().default(true),

        // AWS S3 (optionnel)
        AWS_ACCESS_KEY_ID: Joi.string().optional(),
        AWS_SECRET_ACCESS_KEY: Joi.string().optional(),
        AWS_REGION: Joi.string().optional(),
        AWS_S3_BUCKET: Joi.string().optional(),

        // Rate Limiting
        RATE_LIMIT_WINDOW_MS: Joi.number().default(900000),
        RATE_LIMIT_MAX_REQUESTS: Joi.number().default(100),

        // Monitoring
        SENTRY_DSN: Joi.string().uri().optional(),
      }),
      validationOptions: {
        allowUnknown: true, // Autoriser les variables inconnues
        abortEarly: false,   // Retourner tous les errors
      },
    }),
  ],
})
export class ConfigModule {}
```

## 8. Jest Configuration - jest.config.js (Backend)

```javascript
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: [
    '**/*.(t|j)s',
  ],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  isDebug: process.env.NODE_ENV === 'test',
  moduleNameMapper: {
    '^src/(.*)$': '<rootDir>/$1',
  },
};
```

## 9. TypeScript Config - tsconfig.json (Backend)

```json
{
  "compilerOptions": {
    "module": "commonjs",
    "target": "ES2020",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "noImplicitAny": false,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictPropertyInitialization": true,
    "strictBindCallApply": true,
    "alwaysStrict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "test", "**/*spec.ts"]
}
```

## 10. ESLint Config - .eslintrc.js

```javascript
module.exports = {
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: 'tsconfig.json',
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint/eslint-plugin'],
  extends: [
    'plugin:@typescript-eslint/recommended',
    'plugin:prettier/recommended',
  ],
  root: true,
  env: {
    node: true,
    jest: true,
  },
  ignorePatterns: ['.eslintrc.js'],
  rules: {
    '@typescript-eslint/interface-name-prefix': 'off',
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/no-unused-vars': [
      'error',
      { argsIgnorePattern: '^_' },
    ],
    'prettier/prettier': [
      'error',
      {
        endOfLine: 'auto',
      },
    ],
  },
};
```

## 11. Prettier Config - .prettierrc

```json
{
  "singleQuote": true,
  "trailingComma": "all",
  "tabWidth": 2,
  "semi": true,
  "printWidth": 80,
  "arrowParens": "always",
  "endOfLine": "auto"
}
```

## 12. Vite Config - Frontend (vite.config.ts)

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || 'http://localhost:3001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: process.env.NODE_ENV !== 'production',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
})
```

## 13. Docker Compose Override (développement local) - docker-compose.override.yml

```yaml
version: '3.8'

# Utilisation: docker-compose up
# Cela charge: docker-compose.yml + docker-compose.override.yml

services:
  backend:
    volumes:
      - ./backend:/app
      - /app/node_modules
    environment:
      NODE_ENV: development
    command: npm run start:dev

  frontend:
    volumes:
      - ./frontend:/app
      - /app/node_modules
    environment:
      VITE_ENV: development

  postgres:
    environment:
      POSTGRES_INITDB_ARGS: "-c shared_buffers=256MB -c max_connections=200"
```

## 14. Nginx Config (Frontend Production) - nginx.conf

```nginx
server {
    listen 80;
    server_name _;

    root /usr/share/nginx/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
    gzip_min_length 1024;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;

    # React Router SPA
    location / {
        try_files $uri $uri/ /index.html;
        expires 1h;
    }

    # Static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API proxy
    location /api {
        proxy_pass http://backend:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Health check
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}
```

## 15. GitHub Actions - CI/CD (.github/workflows/deploy.yml)

```yaml
name: Build & Deploy

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15-alpine
        env:
          POSTGRES_PASSWORD: test_password
          POSTGRES_DB: orders_test_db
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install Backend
        run: cd backend && npm ci

      - name: Lint Backend
        run: cd backend && npm run lint

      - name: Test Backend
        run: cd backend && npm run test:cov
        env:
          DATABASE_URL: postgresql://postgres:test_password@localhost:5432/orders_test_db

      - name: Build Backend
        run: cd backend && npm run build

      - name: Install Frontend
        run: cd frontend && npm ci

      - name: Lint Frontend
        run: cd frontend && npm run lint

      - name: Build Frontend
        run: cd frontend && npm run build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    steps:
      - uses: actions/checkout@v3

      - name: Deploy to Production
        run: |
          # Vos commandes de déploiement ici
          echo "Deploying to production..."
```

---

## 🔧 Comment Utiliser Ces Fichiers

1. **Développement local**:
   ```bash
   cp .env.development .env
   # Éditer les valeurs locales si nécessaire
   npm run start:dev
   ```

2. **Production**:
   ```bash
   # Ne jamais commiter .env
   # Utiliser secrets management (AWS Secrets, GitHub Secrets, etc)
   ```

3. **Tests**:
   ```bash
   cp .env.test .env.test.local
   npm run test
   ```

---

**Note**: Jamais commiter les fichiers `.env` réels. Utiliser `.env.example` versionnés et des secrets management en production.
