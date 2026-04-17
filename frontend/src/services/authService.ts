import { api } from './api';
import type { AuthResponse } from '../types/auth.types';

export const authService = {
  async login(email: string, password: string) {
    const response = await api.post<{ data: AuthResponse }>('/auth/login', { email, password });
    return response.data.data;
  },
  async me() {
    const response = await api.get('/auth/me');
    return response.data.data;
  },
};
