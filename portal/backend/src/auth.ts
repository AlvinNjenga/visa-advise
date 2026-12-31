export const SESSION_DURATION_MS = 60 * 60 * 1000;
const COOKIE_NAME = 'portal_session';

export interface AuthEnvironment {
  DEMO_AUTH_ENABLED?: string;
  DEMO_EMAIL?: string;
  DEMO_PASSWORD?: string;
}

const customer = { id: 'demo-customer', name: 'Demo Customer' };

export interface Session {
  user: typeof customer & { email: string };
  expiresAt: number;
}

// Local prototype sessions are deliberately ephemeral. A Worker restart signs users out.
const sessions = new Map<string, Session>();

export function authenticate(email: unknown, password: unknown, env: AuthEnvironment) {
  if (!env.DEMO_EMAIL || !env.DEMO_PASSWORD || typeof email !== 'string' || typeof password !== 'string') {
    return null;
  }

  if (email.trim().toLowerCase() !== env.DEMO_EMAIL.toLowerCase() || password !== env.DEMO_PASSWORD) {
    return null;
  }

  const now = Date.now();
  for (const [token, session] of sessions) {
    if (session.expiresAt <= now) sessions.delete(token);
  }

  const token = crypto.randomUUID() + crypto.randomUUID();
  const session: Session = {
    user: { ...customer, email: env.DEMO_EMAIL },
    expiresAt: now + SESSION_DURATION_MS,
  };
  sessions.set(token, session);
  return { token, session };
}

function getToken(request: Request) {
  const cookies = request.headers.get('Cookie')?.split(';') ?? [];
  return cookies.map(cookie => cookie.trim()).find(cookie => cookie.startsWith(COOKIE_NAME + '='))?.slice(COOKIE_NAME.length + 1);
}

export function getSession(request: Request): Session | null {
  const token = getToken(request);
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  return session;
}

export function revokeSession(request: Request) {
  const token = getToken(request);
  if (token) sessions.delete(token);
}

export function sessionCookie(token = '', maxAge = 0) {
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}
