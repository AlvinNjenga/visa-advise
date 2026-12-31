export interface Session {
  user: { id: string; name: string; email: string };
  expiresAt: number;
}

export async function readSession(signal?: AbortSignal): Promise<Session | null> {
  const response = await fetch('/api/auth/session', { signal, cache: 'no-store' });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error('Unable to check your session. Please try again.');
  return response.json();
}

async function post<T>(path: string, body: object): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.error ?? 'Unable to complete the request. Please try again.');
  }
  return response.json();
}

export function signIn(email: string, password: string) {
  return post<Session>('/api/auth/sign-in', { email, password });
}

export function signOut() {
  return post<{ status: string }>('/api/auth/sign-out', {});
}
