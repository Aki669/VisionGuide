import type { User } from './types';

// The login is kept in the browser so it survives a page refresh.
type Session = { token: string; user: User };

export function getSession(): Session | null {
  return JSON.parse(localStorage.getItem('session') ?? 'null');
}

export function setSession(session: Session | null) {
  if (session) localStorage.setItem('session', JSON.stringify(session));
  else localStorage.removeItem('session');
}

// One helper for every request. It throws an Error with the server's message if something is wrong.
export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = getSession()?.token;
  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status === 204) return undefined as T;

  const data = await response.json().catch(() => ({ error: 'The server is not answering' }));
  if (!response.ok) throw new Error(data.error);
  return data;
}
