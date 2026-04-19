import apiClient from './client';

export interface User {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
}

export async function register(email: string, password: string, name?: string): Promise<User> {
  const { data } = await apiClient.post<{ user: User }>('/auth/register', { email, password, name });
  return data.user;
}

export async function login(email: string, password: string): Promise<User> {
  const { data } = await apiClient.post<{ user: User }>('/auth/login', { email, password });
  return data.user;
}

export async function logout(): Promise<void> {
  await apiClient.post('/auth/logout');
}

export async function getMe(): Promise<User | null> {
  try {
    const { data } = await apiClient.get<{ user: User }>('/auth/me');
    return data.user;
  } catch {
    return null;
  }
}
