import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus, Prisma, UserRole } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateOrderDto } from './dtos/create-order.dto';
import { OrderFilterDto } from './dtos/order-filter.dto';
import { UpdateOrderStatusDto } from './dtos/update-order-status.dto';
import { OrderStatusService } from './services/order-status.service';
import { OrderValidationService } from './services/order-validation.service';

type Actor = { id: string; role: UserRole };

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly validationService: OrderValidationService,
    private readonly statusService: OrderStatusService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(actor: Actor, dto: CreateOrderDto) {
    const store = await this.resolveStore(actor);
    const products = await this.validationService.validateCreation(store.id, dto.supplierId, dto.items);

    const totalAmount = dto.items.reduce((sum, item) => {
      const product = products.find((entry) => entry.id === item.productId)!;
      const unitPrice = Number(product.promotionPrice ?? product.price);
      return sum + unitPrice * item.quantity;
    }, 0);

    const orderNumber = `CMD-${new Date().getFullYear()}-${Date.now()}`;

    const order = await this.prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          storeId: store.id,
          supplierId: dto.supplierId,
          totalAmount,
          finalAmount: totalAmount,
          deliveryAddress: dto.deliveryAddress,
          deliveryCity: dto.deliveryCity,
          deliveryZip: dto.deliveryZip,
          notes: dto.notes,
          status: OrderStatus.SUBMITTED,
          items: {
            create: dto.items.map((item) => {
              const product = products.find((entry) => entry.id === item.productId)!;
              const unitPrice = Number(product.promotionPrice ?? product.price);
              return {
                productId: item.productId,
                quantity: item.quantity,
                priceAtOrder: unitPrice,
                lineTotal: unitPrice * item.quantity,
              };
            }),
          },
          history: {
            create: {
              toStatus: OrderStatus.SUBMITTED,
              changedBy: actor.id,
              reason: 'Commande creee par le magasin',
            },
          },
        },
        include: { items: true, supplier: true, store: true },
      });

      for (const item of dto.items) {
        const product = products.find((entry) => entry.id === item.productId)!;
        await tx.product.update({
          where: { id: product.id },
          data: {
            quantity: {
              decrement: item.quantity,
            },
          },
        });
      }

      return created;
    });

    await this.notificationsService.notifyOrderCreated(order.id, order.supplier.name, order.store.name);

    return order;
  }

  async findAll(actor: Actor, filter: OrderFilterDto) {
    const where: Prisma.OrderWhereInput = {
      status: filter.status,
      supplierId: filter.supplierId,
      storeId: filter.storeId,
      createdAt:
        filter.dateFrom || filter.dateTo
          ? {
              gte: filter.dateFrom ? new Date(filter.dateFrom) : undefined,
              lte: filter.dateTo ? new Date(filter.dateTo) : undefined,
            }
          : undefined,
    };

    if (actor.role === UserRole.STORE) {
      const store = await this.resolveStore(actor);
      where.storeId = store.id;
    }

    if (actor.role === UserRole.SUPPLIER) {
      const supplier = await this.resolveSupplier(actor);
      where.supplierId = supplier.id;
    }

    return this.prisma.order.findMany({
      where,
      include: {
        supplier: true,
        store: true,
        items: { include: { product: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: filter.skip,
      take: filter.take,
    });
  }

  async findOne(id: string, actor: Actor) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        supplier: true,
        store: true,
        items: { include: { product: true } },
        history: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!order) {
      throw new NotFoundException('Commande introuvable');
    }

    await this.assertAccess(actor, order.store.userId, order.supplier.userId);

    return order;
  }

  async updateStatus(id: string, actor: Actor, dto: UpdateOrderStatusDto) {
    const order = await this.findOne(id, actor);

    if (actor.role === UserRole.STORE && dto.status !== OrderStatus.CANCELLED) {
      throw new ForbiddenException('Le magasin ne peut qu annuler');
    }

    if (!this.statusService.canTransitionTo(order.status, dto.status)) {
      throw new BadRequestException(`Transition invalide: ${order.status} -> ${dto.status}`);
    }

    if (actor.role === UserRole.SUPPLIER && order.supplier.userId !== actor.id) {
      throw new ForbiddenException('Commande hors perimetre fournisseur');
    }

    const updated = await this.prisma.order.update({
      where: { id },
      data: {
        status: dto.status,
        cancelledAt: dto.status === OrderStatus.CANCELLED ? new Date() : undefined,
        cancellationReason: dto.status === OrderStatus.CANCELLED ? dto.notes : undefined,
        confirmedAt: dto.status === OrderStatus.CONFIRMED ? new Date() : undefined,
        shippedAt: dto.status === OrderStatus.SHIPPED ? new Date() : undefined,
        deliveredAt: dto.status === OrderStatus.DELIVERED ? new Date() : undefined,
        history: {
          create: {
            fromStatus: order.status,
            toStatus: dto.status,
            changedBy: actor.id,
            reason: dto.notes,
          },
        },
      },
      include: {
        supplier: true,
        store: true,
        items: true,
      },
    });

    await this.notificationsService.notifyOrderStatusChanged(updated.id, updated.status, updated.store.name);

    return updated;
  }

  private async resolveStore(actor: Actor) {
    if (actor.role === UserRole.ADMIN) {
      throw new ForbiddenException('Precisez un compte magasin authentifie');
    }
    const store = await this.prisma.store.findUnique({
      where: { userId: actor.id },
    });
    if (!store) {
      throw new NotFoundException('Magasin introuvable');
    }
    return store;
  }

  private async resolveSupplier(actor: Actor) {
    const supplier = await this.prisma.supplier.findUnique({
      where: { userId: actor.id },
    });
    if (!supplier) {
      throw new NotFoundException('Fournisseur introuvable');
    }
    return supplier;
  }

  private async assertAccess(actor: Actor, storeUserId: string, supplierUserId: string) {
    if (actor.role === UserRole.ADMIN) {
      return;
    }
    if (actor.role === UserRole.STORE && actor.id === storeUserId) {
      return;
    }
    if (actor.role === UserRole.SUPPLIER && actor.id === supplierUserId) {
      return;
    }
    throw new ForbiddenException('Acces refuse a cette commande');
  }
}
