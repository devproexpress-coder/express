import { Injectable } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { ORDER_STATUS_TRANSITIONS } from '../../common/constants/order-statuses';

@Injectable()
export class OrderStatusService {
  canTransitionTo(currentStatus: OrderStatus, targetStatus: OrderStatus) {
    return ORDER_STATUS_TRANSITIONS[currentStatus]?.includes(targetStatus) ?? false;
  }
}
