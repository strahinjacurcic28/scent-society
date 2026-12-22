
import api from './axios';

export interface RegisterData {
  email: string;
  username: string;
  displayName: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  city?: string | null;
  createdAt?: string;
}

interface AuthResponse {
  message: string;
  user: AuthUser;
}

export const authApi = {
  async getCsrfToken() {
    return api.get('/auth/csrf');
  },

  async register(data: RegisterData) {
    const response = await api.post<AuthResponse>(
      '/auth/register',
      data,
    );

    return response.data;
  },

  async login(data: LoginData) {
    const response = await api.post<AuthResponse>(
      '/auth/login',
      data,
    );

    return response.data;
  },

  async getMe() {
    const response = await api.get<AuthUser>('/auth/me');

    return response.data;
  },

  async refresh() {
    const response = await api.post('/auth/refresh');

    return response.data;
  },

  async logout() {
    const response = await api.post('/auth/logout');

    return response.data;
  },
};
