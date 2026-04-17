import { Injectable, Logger } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  async notifyOrderCreated(orderId: string, supplierName: string, storeName: string) {
    this.logger.log(`Nouvelle commande ${orderId} envoyee a ${supplierName} par ${storeName}`);
  }

  async notifyOrderStatusChanged(orderId: string, status: OrderStatus, storeName: string) {
    this.logger.log(`Commande ${orderId} -> ${status} pour ${storeName}`);
  }
}
