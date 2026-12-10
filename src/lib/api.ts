import { Platform } from 'react-native';

const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

export const API_URL = (configuredUrl || Platform.select({
  web: 'http://127.0.0.1:8000',
  default: 'http://127.0.0.1:8000',
})!).replace(/\/+$/, '');

type ApiError = { detail?: string | Array<{ msg?: string }> };

export async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const response = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({} as ApiError));
  if (!response.ok) {
    const detail = (data as ApiError).detail;
    const message = Array.isArray(detail)
      ? detail.map(item => item.msg).filter(Boolean).join(', ')
      : detail;
    throw new Error(message || `Erro ${response.status}`);
  }
  return data as T;
}
