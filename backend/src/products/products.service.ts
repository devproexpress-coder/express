import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { CreateProductDto } from './dtos/create-product.dto';
import { ProductFilterDto } from './dtos/product-filter.dto';
import { UpdateProductDto } from './dtos/update-product.dto';

type Actor = { id: string; role: UserRole };

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(actor: Actor, dto: CreateProductDto) {
    const supplier = await this.resolveSupplier(actor);
    return this.prisma.product.create({
      data: {
        ...dto,
        supplierId: supplier.id,
      },
    });
  }

  async findAll(filter: ProductFilterDto) {
    return this.prisma.product.findMany({
      where: {
        isActive: true,
        supplierId: filter.supplierId,
        categoryId: filter.categoryId,
        name: filter.search ? { contains: filter.search, mode: 'insensitive' } : undefined,
        price: {
          gte: filter.minPrice,
          lte: filter.maxPrice,
        },
      },
      include: {
        supplier: {
          select: { id: true, name: true, city: true, country: true },
        },
        category: true,
      },
      skip: filter.skip,
      take: filter.take,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { supplier: true, category: true },
    });
    if (!product) {
      throw new NotFoundException('Produit introuvable');
    }
    return product;
  }

  async update(id: string, actor: Actor, dto: UpdateProductDto) {
    const product = await this.findOne(id);
    await this.assertCanManageProduct(actor, product.supplierId);
    return this.prisma.product.update({
      where: { id },
      data: dto,
    });
  }

  private async resolveSupplier(actor: Actor) {
    if (actor.role !== UserRole.SUPPLIER) {
      throw new ForbiddenException('Seul un fournisseur peut gerer son catalogue');
    }

    const supplier = await this.prisma.supplier.findUnique({
      where: { userId: actor.id },
    });
    if (!supplier) {
      throw new NotFoundException('Profil fournisseur introuvable');
    }

    return supplier;
  }

  private async assertCanManageProduct(actor: Actor, supplierId: string) {
    if (actor.role === UserRole.ADMIN) {
      return;
    }

    const supplier = await this.resolveSupplier(actor);
    if (supplier.id !== supplierId) {
      throw new ForbiddenException('Acces refuse a ce produit');
    }
  }
}
