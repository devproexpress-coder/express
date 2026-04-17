import { api } from './api';
import type { Order } from '../types/order.types';

export const orderService = {
  async getOrders() {
    const response = await api.get<{ data: Order[] }>('/orders');
    return response.data.data;
  },
  async createOrder(payload: Record<string, unknown>) {
    const response = await api.post('/orders', payload);
    return response.data.data;
  },
  async updateStatus(id: string, status: string, notes?: string) {
    const response = await api.put(`/orders/${id}/status`, { status, notes });
    return response.data.data;
  },
};
