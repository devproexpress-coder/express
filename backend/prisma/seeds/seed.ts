import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('admin12345', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: adminPassword,
      firstName: 'System',
      lastName: 'Admin',
      role: UserRole.ADMIN,
    },
  });

  const supplierUser = await prisma.user.upsert({
    where: { email: 'supplier@example.com' },
    update: {},
    create: {
      email: 'supplier@example.com',
      password: await bcrypt.hash('supplier12345', 10),
      firstName: 'Alice',
      lastName: 'Supplier',
      role: UserRole.SUPPLIER,
    },
  });

  const storeUser = await prisma.user.upsert({
    where: { email: 'store@example.com' },
    update: {},
    create: {
      email: 'store@example.com',
      password: await bcrypt.hash('store12345', 10),
      firstName: 'Marc',
      lastName: 'Store',
      role: UserRole.STORE,
    },
  });

  const supplier = await prisma.supplier.upsert({
    where: { email: 'supplier@example.com' },
    update: {},
    create: {
      name: 'Fresh Fruits Import',
      email: 'supplier@example.com',
      phone: '+33123456789',
      city: 'Lille',
      country: 'France',
      paymentTerms: 'NET30',
      deliveryTime: 3,
      userId: supplierUser.id,
    },
  });

  const store = await prisma.store.upsert({
    where: { email: 'store@example.com' },
    update: {},
    create: {
      name: 'Magasin Central',
      email: 'store@example.com',
      phone: '+33987654321',
      city: 'Bruxelles',
      country: 'Belgique',
      storeType: 'Epicerie',
      contactPerson: 'Marc Store',
      userId: storeUser.id,
    },
  });

  const category = await prisma.productCategory.upsert({
    where: {
      supplierId_name: {
        supplierId: supplier.id,
        name: 'Fruits frais',
      },
    },
    update: {},
    create: {
      name: 'Fruits frais',
      supplierId: supplier.id,
    },
  });

  await prisma.product.upsert({
    where: {
      supplierId_sku: {
        supplierId: supplier.id,
        sku: 'POMME-001',
      },
    },
    update: {},
    create: {
      sku: 'POMME-001',
      name: 'Pommes Gala',
      price: 2.2,
      quantity: 500,
      unit: 'kg',
      supplierId: supplier.id,
      categoryId: category.id,
    },
  });

  console.log({ adminId: admin.id, supplierId: supplier.id, storeId: store.id });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
