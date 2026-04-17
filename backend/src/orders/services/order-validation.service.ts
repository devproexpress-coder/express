import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class OrderValidationService {
  constructor(private readonly prisma: PrismaService) {}

  async validateCreation(storeId: string, supplierId: string, items: Array<{ productId: string; quantity: number }>) {
    const [store, supplier, products] = await Promise.all([
      this.prisma.store.findUnique({ where: { id: storeId } }),
      this.prisma.supplier.findUnique({ where: { id: supplierId } }),
      this.prisma.product.findMany({ where: { id: { in: items.map((item) => item.productId) } } }),
    ]);

    if (!store?.isActive) {
      throw new BadRequestException('Le magasin est inactif');
    }
    if (!supplier?.isActive) {
      throw new BadRequestException('Le fournisseur est inactif');
    }

    for (const item of items) {
      const product = products.find((entry) => entry.id === item.productId);
      if (!product) {
        throw new BadRequestException(`Produit introuvable: ${item.productId}`);
      }
      if (product.supplierId !== supplierId) {
        throw new BadRequestException(`Le produit ${product.name} n'appartient pas au fournisseur cible`);
      }
      if (!product.isActive || product.quantity < item.quantity) {
        throw new BadRequestException(`Stock insuffisant pour ${product.name}`);
      }
    }

    return products;
  }
}
