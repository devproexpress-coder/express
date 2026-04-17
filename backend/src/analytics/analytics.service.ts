import { Injectable } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAdminDashboard() {
    const [users, suppliers, stores, products, orders] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.supplier.count(),
      this.prisma.store.count(),
      this.prisma.product.count({ where: { isActive: true } }),
      this.prisma.order.findMany(),
    ]);

    return {
      totals: {
        users,
        suppliers,
        stores,
        products,
        orders: orders.length,
      },
      revenue: orders.reduce((sum, order) => sum + Number(order.finalAmount), 0),
      latestOrders: orders.slice(0, 5),
    };
  }

  async getMyDashboard(userId: string, role: UserRole) {
    if (role === UserRole.SUPPLIER) {
      const supplier = await this.prisma.supplier.findUnique({ where: { userId } });
      const [products, orders] = await Promise.all([
        this.prisma.product.count({ where: { supplierId: supplier?.id } }),
        this.prisma.order.findMany({ where: { supplierId: supplier?.id }, orderBy: { createdAt: 'desc' }, take: 10 }),
      ]);
      return { role, products, orders };
    }

    if (role === UserRole.STORE) {
      const store = await this.prisma.store.findUnique({ where: { userId } });
      const orders = await this.prisma.order.findMany({
        where: { storeId: store?.id },
        orderBy: { createdAt: 'desc' },
        take: 10,
      });
      return {
        role,
        orders,
        spend: orders.reduce((sum, order) => sum + Number(order.finalAmount), 0),
      };
    }

    return this.getAdminDashboard();
  }
}
