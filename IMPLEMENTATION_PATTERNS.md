# Patterns et Implémentations - Plateforme de Gestion de Commandes

## 1. Patterns Globaux NestJS

### Configuration Module (config.module.ts)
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
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test')
          .default('development'),
        PORT: Joi.number().default(3001),
        DATABASE_URL: Joi.string().required(),
        JWT_SECRET: Joi.string().required(),
        JWT_EXPIRATION: Joi.string().default('7d'),
        REDIS_URL: Joi.string().required(),
      }),
      validationOptions: {
        allowUnknown: true,
        abortEarly: true,
      },
    }),
  ],
})
export class ConfigModule {}
```

### Database Module (database.module.ts)
```typescript
import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class DatabaseModule {}
```

### Prisma Service (prisma.service.ts)
```typescript
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async cleanDatabase() {
    if (process.env.NODE_ENV === 'test') {
      const models = Reflect.ownKeys(this).filter(
        (key) => this[key]?.count,
      );

      return Promise.all(
        models.map((modelKey) => this[modelKey].deleteMany()),
      );
    }
  }
}
```

## 2. Module Orders - Implémentation Avancée

### Order Status Service (order-status.service.ts)
```typescript
import { Injectable } from '@nestjs/common';

@Injectable()
export class OrderStatusService {
  // Matrice des transitions de statut valides
  private readonly validTransitions = {
    DRAFT: ['SUBMITTED', 'CANCELLED'],
    SUBMITTED: ['CONFIRMED', 'REJECTED', 'CANCELLED'],
    CONFIRMED: ['PREPARED', 'REJECTED', 'CANCELLED'],
    PREPARED: ['SHIPPED', 'REJECTED'],
    SHIPPED: ['DELIVERED'],
    DELIVERED: ['COMPLETED'],
    COMPLETED: [],
    REJECTED: ['DRAFT'],
    CANCELLED: [],
  };

  isValidTransition(fromStatus: string, toStatus: string): boolean {
    const allowedTransitions = this.validTransitions[fromStatus] || [];
    return allowedTransitions.includes(toStatus);
  }

  canTransitionTo(currentStatus: string, targetStatus: string): boolean {
    return this.isValidTransition(currentStatus, targetStatus);
  }

  getAvailableTransitions(currentStatus: string): string[] {
    return this.validTransitions[currentStatus] || [];
  }
}
```

### Order Validation Service (order-validation.service.ts)
```typescript
import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class OrderValidationService {
  constructor(private prisma: PrismaService) {}

  async validateProductsExist(productIds: string[]): Promise<boolean> {
    const foundProducts = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (foundProducts.length !== productIds.length) {
      throw new BadRequestException('Certains produits n\'existent pas');
    }

    return true;
  }

  async validateProductsInStock(
    items: Array<{ productId: string; quantity: number }>,
  ): Promise<boolean> {
    const productsToCheck = await this.prisma.product.findMany({
      where: {
        id: { in: items.map((i) => i.productId) },
      },
    });

    for (const item of items) {
      const product = productsToCheck.find((p) => p.id === item.productId);
      if (!product || product.quantity < item.quantity) {
        throw new BadRequestException(
          `Stock insuffisant pour le produit ${product?.name}`,
        );
      }
    }

    return true;
  }

  async validateSupplierActive(supplierId: string): Promise<boolean> {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id: supplierId },
    });

    if (!supplier?.isActive) {
      throw new BadRequestException('Le fournisseur n\'est pas actif');
    }

    return true;
  }

  async validateStoreActive(storeId: string): Promise<boolean> {
    const store = await this.prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store?.isActive) {
      throw new BadRequestException('Le magasin n\'est pas actif');
    }

    return true;
  }

  async checkStoreCreditLimit(storeId: string, amount: number): Promise<boolean> {
    const store = await this.prisma.store.findUnique({
      where: { id: storeId },
    });

    if (store?.creditLimit && amount > store.creditLimit) {
      throw new BadRequestException(
        `Le montant dépasse la limite de crédit du magasin`,
      );
    }

    return true;
  }
}
```

### Orders Controller Complet
```typescript
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dtos/create-order.dto';
import { UpdateOrderStatusDto } from './dtos/update-order-status.dto';
import { OrderFilterDto } from './dtos/order-filter.dto';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Orders')
@ApiBearerAuth()
@Controller('api/orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Créer une nouvelle commande' })
  @Roles(UserRole.STORE, UserRole.ADMIN)
  async create(
    @Body() createOrderDto: CreateOrderDto,
    @CurrentUser() user: any,
  ) {
    return this.ordersService.create(user.id, createOrderDto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister les commandes' })
  @Roles(UserRole.ADMIN, UserRole.SUPPLIER, UserRole.STORE)
  async findAll(
    @Query() filter: OrderFilterDto,
    @CurrentUser() user: any,
  ) {
    return this.ordersService.findAll(user.id, filter);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer une commande' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.ordersService.findById(id, user.id);
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Mettre à jour le statut d\'une commande' })
  @Roles(UserRole.ADMIN, UserRole.SUPPLIER)
  async updateStatus(
    @Param('id') id: string,
    @Body() updateDto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(id, updateDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Mettre à jour une commande' })
  @Roles(UserRole.STORE)
  async update(
    @Param('id') id: string,
    @Body() updateDto: CreateOrderDto,
    @CurrentUser() user: any,
  ) {
    // Vérifier droits d'accès
    const order = await this.ordersService.findById(id, user.id);
    return this.ordersService.update(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer une commande' })
  @Roles(UserRole.STORE, UserRole.ADMIN)
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.ordersService.cancel(id, 'Annulée par l\'utilisateur');
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Annuler une commande' })
  async cancel(
    @Param('id') id: string,
    @Body('reason') reason: string,
  ) {
    return this.ordersService.cancel(id, reason);
  }

  @Get(':id/history')
  @ApiOperation({ summary: 'Récupérer l\'historique d\'une commande' })
  async getHistory(@Param('id') id: string) {
    return this.ordersService.getOrderHistory(id);
  }
}
```

## 3. Interceptors et Pipes Personnalisés

### Transform Interceptor (transform.interceptor.ts)
```typescript
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => ({
        success: true,
        data,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}
```

### Logging Interceptor (logging.interceptor.ts)
```typescript
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;
    const now = Date.now();

    return next.handle().pipe(
      tap(() => {
        const response = context.switchToHttp().getResponse();
        const delay = Date.now() - now;

        this.logger.log(
          `${method} ${url} ${response.statusCode} +${delay}ms`,
        );
      }),
    );
  }
}
```

## 4. Guards et Decorators

### JWT Auth Guard (jwt.guard.ts)
```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest(err, user, info) {
    if (err || !user) {
      throw err || new UnauthorizedException('Authentification requise');
    }
    return user;
  }
}
```

### Roles Guard (roles.guard.ts)
```typescript
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>(
      'roles',
      context.getHandler(),
    );

    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !requiredRoles.includes(user.role)) {
      throw new ForbiddenException('Vous n\'avez pas les droits d\'accès');
    }

    return true;
  }
}
```

### Roles Decorator (roles.decorator.ts)
```typescript
import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@prisma/client';

export const Roles = (...roles: UserRole[]) => SetMetadata('roles', roles);
```

### Current User Decorator (current-user.decorator.ts)
```typescript
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
```

## 5. Exception Filters

### HTTP Exception Filter (http-exception.filter.ts)
```typescript
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    let message = 'Une erreur est survenue';
    let errors = null;

    if (typeof exceptionResponse === 'object') {
      message = exceptionResponse['message'] || message;
      errors = exceptionResponse['error'];
    }

    this.logger.error(`[${status}] ${message}`, exception.stack);

    response.status(status).json({
      success: false,
      statusCode: status,
      message,
      errors,
      timestamp: new Date().toISOString(),
    });
  }
}
```

## 6. App Module (app.module.ts)

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { OrdersModule } from './orders/orders.module';
import { ProductsModule } from './products/products.module';
import { SuppliersModule } from './suppliers/suppliers.module';
import { StoresModule } from './stores/stores.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { DatabaseModule } from './database/database.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
    }),
    DatabaseModule,
    AuthModule,
    UsersModule,
    OrdersModule,
    ProductsModule,
    SuppliersModule,
    StoresModule,
    NotificationsModule,
    AnalyticsModule,
  ],
})
export class AppModule {}
```

## 7. Main (main.ts)

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Filters
  app.useGlobalFilters(new HttpExceptionFilter());

  // Interceptors
  app.useGlobalInterceptors(
    new LoggingInterceptor(),
    new TransformInterceptor(),
  );

  // CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  });

  // Swagger Documentation
  const config = new DocumentBuilder()
    .setTitle('API de Gestion de Commandes')
    .setDescription('Documentation de l\'API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT || 3001;
  await app.listen(port);

  console.log(`🚀 Application running on http://localhost:${port}`);
  console.log(`📚 API docs available at http://localhost:${port}/api`);
}

bootstrap().catch((error) => {
  console.error('Failed to start application:', error);
  process.exit(1);
});
```

## 8. Seed Database (seed.ts)

```typescript
import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.user.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.store.deleteMany();

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.ADMIN,
    },
  });

  // Create sample supplier
  const supplierPassword = await bcrypt.hash('supplier123', 10);
  const supplierUser = await prisma.user.create({
    data: {
      email: 'supplier@example.com',
      password: supplierPassword,
      firstName: 'Fournisseur',
      lastName: 'Test',
      role: UserRole.SUPPLIER,
    },
  });

  const supplier = await prisma.supplier.create({
    data: {
      name: 'Fournisseur Exemple',
      email: 'supplier@example.com',
      phone: '+33612345678',
      userId: supplierUser.id,
    },
  });

  // Create sample store
  const storePassword = await bcrypt.hash('store123', 10);
  const storeUser = await prisma.user.create({
    data: {
      email: 'store@example.com',
      password: storePassword,
      firstName: 'Magasin',
      lastName: 'Test',
      role: UserRole.STORE,
    },
  });

  const store = await prisma.store.create({
    data: {
      name: 'Magasin Exemple',
      email: 'store@example.com',
      userId: storeUser.id,
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log('Admin:', admin);
  console.log('Supplier:', supplier);
  console.log('Store:', store);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

## 9. Tests Unitaires Exemple (orders.service.spec.ts)

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { OrdersService } from './orders.service';
import { PrismaService } from '../database/prisma.service';
import { OrderStatusService } from './services/order-status.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('OrdersService', () => {
  let service: OrdersService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        OrderStatusService,
        {
          provide: PrismaService,
          useValue: {
            order: {
              create: jest.fn(),
              findUnique: jest.fn(),
              findMany: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
            },
            product: {
              findMany: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create an order', async () => {
      const createOrderDto = {
        storeId: 'store-1',
        supplierId: 'supplier-1',
        items: [{ productId: 'product-1', quantity: 10 }],
      };

      await service.create('user-1', createOrderDto);

      expect(prisma.order.create).toHaveBeenCalled();
    });

    it('should throw error if product does not exist', async () => {
      (prisma.product.findMany as jest.Mock).mockResolvedValue([]);

      const createOrderDto = {
        storeId: 'store-1',
        supplierId: 'supplier-1',
        items: [{ productId: 'invalid-product', quantity: 10 }],
      };

      await expect(service.create('user-1', createOrderDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
```

## 10. Commandes Utiles

```bash
# Générer structures NestJS
nest generate module <name>
nest generate service <name>
nest generate controller <name>
nest generate pipe <name>
nest generate guard <name>
nest generate filter <name>
nest generate decorator <name>

# Prisma
npx prisma migrate dev --name <name>   # Créer migration
npx prisma db push                      # Synchroniser schema
npx prisma db seed                      # Exécuter seed
npx prisma studio                       # Ouvrir UI

# Tests
npm run test                            # Tests unitaires
npm run test:cov                        # Couverture de code
npm run test:e2e                        # Tests E2E
```

## Résumé des Patterns Clés

1. **Validation**: DTOs + Class-Validator + Pipes
2. **Erreurs**: Custom Exception Filters
3. **Sécurité**: JWT Guard + Roles Guard + Decorators
4. **Logging**: Logging Interceptor + Winston
5. **Transformations**: Transform Interceptor
6. **DB**: Prisma Service + Migrations
7. **API Docs**: Swagger Decorators
