import { api } from './api';
import type { CreateStorePayload, CreateSupplierPayload } from '../types/admin.types';

export const adminService = {
  async getDashboard() {
    const response = await api.get('/analytics/dashboard');
    return response.data.data;
  },
  async getSuppliers() {
    const response = await api.get('/suppliers');
    return response.data.data;
  },
  async getStores() {
    const response = await api.get('/stores');
    return response.data.data;
  },
  async createSupplier(payload: CreateSupplierPayload) {
    const response = await api.post('/suppliers', payload);
    return response.data.data;
  },
  async createStore(payload: CreateStorePayload) {
    const response = await api.post('/stores', payload);
    return response.data.data;
  },
};
