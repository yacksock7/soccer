import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('apollo-fc-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('apollo-fc-token');
      localStorage.removeItem('apollo-fc-admin');
      window.location.href = '/admin/login';
    }
    return Promise.reject(err);
  },
);

export interface Admin {
  id: number;
  username: string;
  name: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR';
  mustChangePassword: boolean;
}

export interface LoginResponse {
  token: string;
  admin: Admin;
  mustChangePassword: boolean;
}

export async function login(username: string, password: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/auth/login', { username, password });
  return data;
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout').catch(() => {});
}

export async function getMe(): Promise<Admin> {
  const { data } = await api.get<Admin>('/auth/me');
  return data;
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await api.put('/auth/change-password', { currentPassword, newPassword });
}

export { api };
