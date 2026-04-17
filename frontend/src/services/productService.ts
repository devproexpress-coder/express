import { api } from './api';
import type { Product } from '../types/product.types';

export const productService = {
  async getProducts(params?: Record<string, string | number>) {
    const response = await api.get<{ data: Product[] }>('/products', { params });
    return response.data.data;
  },
  async createProduct(payload: Record<string, unknown>) {
    const response = await api.post('/products', payload);
    return response.data.data;
  },
};
