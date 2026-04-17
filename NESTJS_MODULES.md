# Modules NestJS - Détail des Implémentations

## 1. Module Auth

### auth.module.ts
```typescript
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get('JWT_EXPIRATION', '7d'),
        },
      }),
    }),
    UsersModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, LocalStrategy],
  exports: [AuthService, PassportModule, JwtModule],
})
export class AuthModule {}
```

### auth.service.ts
```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dtos/login.dto';
import { RegisterDto } from './dtos/register.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (user && await bcrypt.compare(password, user.password)) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Identifiants invalides');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return {
      accessToken: this.jwtService.sign(payload),
      refreshToken: this.jwtService.sign(payload, { expiresIn: '30d' }),
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }

  async register(registerDto: RegisterDto) {
    const user = await this.usersService.create(registerDto);
    const { password, ...result } = user;
    return result;
  }

  async refreshToken(token: string) {
    try {
      const decoded = this.jwtService.verify(token);
      const payload = {
        sub: decoded.sub,
        email: decoded.email,
        role: decoded.role,
      };
      return {
        accessToken: this.jwtService.sign(payload),
      };
    } catch (error) {
      throw new UnauthorizedException('Token invalide');
    }
  }

  async validateToken(token: string) {
    try {
      return this.jwtService.verify(token);
    } catch (error) {
      throw new UnauthorizedException('Token invalide');
    }
  }
}
```

### auth.controller.ts
```typescript
import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { LoginDto } from './dtos/login.dto';
import { RegisterDto } from './dtos/register.dto';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Authentication')
@Controller('api/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Connexion utilisateur' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('register')
  @ApiOperation({ summary: 'Inscription nouvel utilisateur' })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Rafraîchir token' })
  async refresh(@Body('refreshToken') refreshToken: string) {
    return this.authService.refreshToken(refreshToken);
  }
}
```

## 2. Module Users

### users.service.ts
```typescript
import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateUserDto } from './dtos/create-user.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const { email, password, ...rest } = createUserDto;

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Email déjà utilisé');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    return this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        ...rest,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
      },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        createdAt: true,
        supplier: true,
        store: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    return this.prisma.user.update({
      where: { id },
      data: updateUserDto,
    });
  }

  async findAll(skip: number = 0, take: number = 10, role?: string) {
    return this.prisma.user.findMany({
      where: role ? { role } : {},
      skip,
      take,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
  }

  async delete(id: string) {
    return this.prisma.user.delete({
      where: { id },
    });
  }
}
```

## 3. Module Orders

### orders.service.ts
```typescript
import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateOrderDto } from './dtos/create-order.dto';
import { UpdateOrderStatusDto } from './dtos/update-order-status.dto';
import { OrderFilterDto } from './dtos/order-filter.dto';
import { OrderStatusService } from './services/order-status.service';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private statusService: OrderStatusService,
  ) {}

  async create(userId: string, createOrderDto: CreateOrderDto) {
    // Validation des produits
    const products = await this.prisma.product.findMany({
      where: {
        id: { in: createOrderDto.items.map((i) => i.productId) },
      },
    });

    if (products.length !== createOrderDto.items.length) {
      throw new BadRequestException('Certains produits sont invalides');
    }

    // Validation du fournisseur
    const supplier = await this.prisma.supplier.findUnique({
      where: { id: createOrderDto.supplierId },
    });

    if (!supplier) {
      throw new NotFoundException('Fournisseur non trouvé');
    }

    // Calcul du total
    const total = createOrderDto.items.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      return sum + (product?.price || 0) * item.quantity;
    }, 0);

    return this.prisma.order.create({
      data: {
        storeId: createOrderDto.storeId,
        supplierId: createOrderDto.supplierId,
        totalAmount: total,
        status: 'DRAFT',
        items: {
          create: createOrderDto.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            priceAtOrder: products.find((p) => p.id === item.productId)
              ?.price || 0,
          })),
        },
      },
      include: { items: true, store: true, supplier: true },
    });
  }

  async findById(id: string, userId?: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: { include: { product: true } },
        store: true,
        supplier: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Commande non trouvée');
    }

    // Vérification des droits d'accès
    if (userId) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (
        user?.role === 'STORE' &&
        order.storeId !== user.id
      ) {
        throw new ForbiddenException('Accès refusé');
      }

      if (
        user?.role === 'SUPPLIER' &&
        order.supplierId !== user.id
      ) {
        throw new ForbiddenException('Accès refusé');
      }
    }

    return order;
  }

  async findAll(userId?: string, filter?: OrderFilterDto) {
    const where: any = {};

    if (filter?.storeId) where.storeId = filter.storeId;
    if (filter?.supplierId) where.supplierId = filter.supplierId;
    if (filter?.status) where.status = filter.status;

    if (filter?.dateFrom || filter?.dateTo) {
      where.createdAt = {};
      if (filter.dateFrom) where.createdAt.gte = filter.dateFrom;
      if (filter.dateTo) where.createdAt.lte = filter.dateTo;
    }

    return this.prisma.order.findMany({
      where,
      include: {
        items: { include: { product: true } },
        store: true,
        supplier: true,
      },
      orderBy: { createdAt: 'desc' },
      skip: filter?.skip || 0,
      take: filter?.take || 10,
    });
  }

  async updateStatus(orderId: string, updateDto: UpdateOrderStatusDto) {
    const order = await this.findById(orderId);

    // Validation de la transition de statut
    const isValidTransition = this.statusService.isValidTransition(
      order.status,
      updateDto.status,
    );

    if (!isValidTransition) {
      throw new BadRequestException(
        `Transition de ${order.status} à ${updateDto.status} non autorisée`,
      );
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: updateDto.status,
        notes: updateDto.notes,
      },
      include: { items: true, store: true, supplier: true },
    });

    // Émettre un événement de notification
    // await this.notificationService.sendOrderStatusUpdate(updatedOrder);

    return updatedOrder;
  }

  async cancel(orderId: string, reason: string) {
    const order = await this.findById(orderId);

    if (['SHIPPED', 'DELIVERED', 'COMPLETED'].includes(order.status)) {
      throw new BadRequestException(
        'Impossible d\'annuler une commande à ce stade',
      );
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        cancellationReason: reason,
      },
    });
  }
}
```

## 4. Module Products

### products.service.ts
```typescript
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateProductDto } from './dtos/create-product.dto';
import { UpdateProductDto } from './dtos/update-product.dto';
import { ProductFilterDto } from './dtos/product-filter.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async create(supplierId: string, createProductDto: CreateProductDto) {
    if (createProductDto.price < 0) {
      throw new BadRequestException('Le prix ne peut pas être négatif');
    }

    return this.prisma.product.create({
      data: {
        ...createProductDto,
        supplierId,
      },
    });
  }

  async findById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        supplier: { select: { id: true, name: true } },
      },
    });

    if (!product) {
      throw new NotFoundException('Produit non trouvé');
    }

    return product;
  }

  async findAll(filter?: ProductFilterDto) {
    const where: any = {};

    if (filter?.supplierId) where.supplierId = filter.supplierId;
    if (filter?.categoryId) where.categoryId = filter.categoryId;
    if (filter?.search) {
      where.OR = [
        { name: { contains: filter.search, mode: 'insensitive' } },
        { description: { contains: filter.search, mode: 'insensitive' } },
      ];
    }
    if (filter?.minPrice !== undefined)
      where.price = { gte: filter.minPrice };
    if (filter?.maxPrice !== undefined)
      where.price = {
        ...where.price,
        lte: filter.maxPrice,
      };

    return this.prisma.product.findMany({
      where,
      include: {
        category: true,
        supplier: { select: { id: true, name: true } },
      },
      orderBy: filter?.orderBy || { createdAt: 'desc' },
      skip: filter?.skip || 0,
      take: filter?.take || 20,
    });
  }

  async update(id: string, supplierId: string, updateDto: UpdateProductDto) {
    const product = await this.findById(id);

    // Vérifier que le produit appartient au fournisseur
    if (product.supplierId !== supplierId) {
      throw new BadRequestException(
        'Vous ne pouvez pas modifier ce produit',
      );
    }

    return this.prisma.product.update({
      where: { id },
      data: updateDto,
    });
  }

  async delete(id: string, supplierId: string) {
    const product = await this.findById(id);

    if (product.supplierId !== supplierId) {
      throw new BadRequestException(
        'Vous ne pouvez pas supprimer ce produit',
      );
    }

    return this.prisma.product.delete({
      where: { id },
    });
  }

  async getBySupplierId(supplierId: string) {
    return this.prisma.product.findMany({
      where: { supplierId },
      include: { category: true },
    });
  }
}
```

## 5. Module Suppliers

### suppliers.service.ts
```typescript
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateSupplierDto } from './dtos/create-supplier.dto';
import { UpdateSupplierDto } from './dtos/update-supplier.dto';

@Injectable()
export class SuppliersService {
  constructor(private prisma: PrismaService) {}

  async create(createDto: CreateSupplierDto) {
    const existingSupplier = await this.prisma.supplier.findUnique({
      where: { email: createDto.email },
    });

    if (existingSupplier) {
      throw new ConflictException('Email du fournisseur déjà existant');
    }

    return this.prisma.supplier.create({
      data: createDto,
    });
  }

  async findById(id: string) {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id },
      include: {
        products: true,
        orders: true,
        user: true,
      },
    });

    if (!supplier) {
      throw new NotFoundException('Fournisseur non trouvé');
    }

    return supplier;
  }

  async findAll(skip: number = 0, take: number = 10) {
    return this.prisma.supplier.findMany({
      skip,
      take,
      include: {
        _count: {
          select: { products: true, orders: true },
        },
      },
    });
  }

  async update(id: string, updateDto: UpdateSupplierDto) {
    await this.findById(id);

    return this.prisma.supplier.update({
      where: { id },
      data: updateDto,
    });
  }

  async delete(id: string) {
    await this.findById(id);

    return this.prisma.supplier.delete({
      where: { id },
    });
  }

  async getStats(supplierId: string) {
    const supplier = await this.findById(supplierId);

    const totalOrders = await this.prisma.order.count({
      where: { supplierId },
    });

    const totalRevenue = await this.prisma.order.aggregate({
      where: { supplierId },
      _sum: { totalAmount: true },
    });

    const totalProducts = await this.prisma.product.count({
      where: { supplierId },
    });

    return {
      supplier,
      totalOrders,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      totalProducts,
    };
  }
}
```

## 6. Module Stores

### stores.service.ts
```typescript
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateStoreDto } from './dtos/create-store.dto';
import { UpdateStoreDto } from './dtos/update-store.dto';

@Injectable()
export class StoresService {
  constructor(private prisma: PrismaService) {}

  async create(createDto: CreateStoreDto) {
    const existingStore = await this.prisma.store.findUnique({
      where: { email: createDto.email },
    });

    if (existingStore) {
      throw new ConflictException('Email du magasin déjà existant');
    }

    return this.prisma.store.create({
      data: createDto,
    });
  }

  async findById(id: string) {
    const store = await this.prisma.store.findUnique({
      where: { id },
      include: {
        orders: true,
        user: true,
      },
    });

    if (!store) {
      throw new NotFoundException('Magasin non trouvé');
    }

    return store;
  }

  async findAll(skip: number = 0, take: number = 10) {
    return this.prisma.store.findMany({
      skip,
      take,
      include: {
        _count: {
          select: { orders: true },
        },
      },
    });
  }

  async update(id: string, updateDto: UpdateStoreDto) {
    await this.findById(id);

    return this.prisma.store.update({
      where: { id },
      data: updateDto,
    });
  }

  async delete(id: string) {
    await this.findById(id);

    return this.prisma.store.delete({
      where: { id },
    });
  }

  async getStats(storeId: string) {
    const store = await this.findById(storeId);

    const totalOrders = await this.prisma.order.count({
      where: { storeId },
    });

    const totalSpent = await this.prisma.order.aggregate({
      where: { storeId },
      _sum: { totalAmount: true },
    });

    const pendingOrders = await this.prisma.order.count({
      where: {
        storeId,
        status: { in: ['DRAFT', 'SUBMITTED', 'CONFIRMED'] },
      },
    });

    return {
      store,
      totalOrders,
      totalSpent: totalSpent._sum.totalAmount || 0,
      pendingOrders,
    };
  }
}
```

## Structure des autres modules

Les modules **Notifications** et **Analytics** suivent le même pattern avec:
- `*.module.ts` - Déclaration du module
- `*.service.ts` - Logique métier
- `*.controller.ts` - Endpoints API
- `dtos/` - Data Transfer Objects
