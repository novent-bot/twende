import { Platform } from 'react-native';

export const API_URL = Platform.select({
  web: 'http://127.0.0.1:8000',
  default: 'http://127.0.0.1:8000',
})!;

export async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || `Erro ${response.status}`);
  return data as T;
}
