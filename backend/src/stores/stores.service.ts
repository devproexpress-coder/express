import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { UsersService } from '../users/users.service';
import { CreateStoreDto } from './dtos/create-store.dto';
import { UpdateStoreDto } from './dtos/update-store.dto';

@Injectable()
export class StoresService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
  ) {}

  async create(dto: CreateStoreDto, actorId: string) {
    const user = await this.usersService.create(
      {
        email: dto.email,
        password: dto.temporaryPassword,
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        role: UserRole.STORE,
      },
      actorId,
    );

    return this.prisma.store.create({
      data: {
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        address: dto.address,
        city: dto.city,
        country: dto.country,
        storeType: dto.storeType,
        contactPerson: dto.contactPerson,
        creditLimit: dto.creditLimit,
        userId: user.id,
      },
      include: { user: { select: { id: true, email: true, firstName: true, lastName: true } } },
    });
  }

  findAll() {
    return this.prisma.store.findMany({
      include: { user: { select: { id: true, email: true, firstName: true, lastName: true, isActive: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const store = await this.prisma.store.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, firstName: true, lastName: true, isActive: true } },
        orders: true,
      },
    });
    if (!store) {
      throw new NotFoundException('Magasin introuvable');
    }
    return store;
  }

  async update(id: string, dto: UpdateStoreDto) {
    await this.findOne(id);
    return this.prisma.store.update({
      where: { id },
      data: dto,
    });
  }
}
