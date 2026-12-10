import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { request } from '../lib/api';

type User = { id: number; name: string; username: string };
type AuthValue = {
  user: User | null; loading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  register: (name: string, username: string, identifier: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};
const AuthContext = createContext<AuthValue | null>(null);
const KEY = 'twende_access_token';

async function readToken() {
  if (Platform.OS === 'web') return globalThis.localStorage?.getItem(KEY) ?? null;
  return SecureStore.getItemAsync(KEY);
}
async function saveToken(token: string | null) {
  if (Platform.OS === 'web') {
    if (token) globalThis.localStorage?.setItem(KEY, token);
    else globalThis.localStorage?.removeItem(KEY);
  } else if (token) await SecureStore.setItemAsync(KEY, token);
  else await SecureStore.deleteItemAsync(KEY);
}

export function AuthProvider({ children }: React.PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const token = await readToken();
        if (token) {
          const me = await request<User>('/auth/me', {}, token);
          if (alive) setUser(me);
        }
      } catch { await saveToken(null); }
      finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, []);

  async function authenticate(path: string, body: object) {
    const result = await request<{access_token:string; user:User}>(path, {
      method: 'POST', body: JSON.stringify(body),
    });
    await saveToken(result.access_token);
    setUser(result.user);
  }
  const value = useMemo<AuthValue>(() => ({
    user, loading,
    login: (identifier, password) => authenticate('/auth/login', { identifier, password }),
    register: (name, username, identifier, password) =>
      authenticate('/auth/register', { name, username, identifier, password }),
    logout: async () => { await saveToken(null); setUser(null); },
  }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth deve ser utilizado dentro de AuthProvider.');
  return value;
}
