import { authenticate, getSession, revokeSession, sessionCookie, SESSION_DURATION_MS, type AuthEnvironment } from './auth';
import { checkModel, OpenRouterError, type OpenRouterEnvironment } from './openrouter';
import { getUploadedStatement, removeUploadedStatement, uploadStatement, UploadError } from './financial-checker';
import { AssessmentError, extractStatement, generateReport, getAssessment } from './assessment';

function json(body: object, status = 200, headers: HeadersInit = {}) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', ...headers },
  });
}

function methodNotAllowed(method: string) {
  return json({ error: 'Method not allowed' }, 405, { Allow: method });
}

function isLocalRequest(request: Request) {
  const url = new URL(request.url);
  return url.hostname === '127.0.0.1' || url.hostname === 'localhost';
}

function isSameOrigin(request: Request) {
  const origin = request.headers.get('Origin');
  const frontendOrigins = ['http://127.0.0.1:5173', 'http://localhost:5173'];
  return !origin || origin === new URL(request.url).origin || frontendOrigins.includes(origin);
}

function sameOriginMutation(request: Request) {
  return isSameOrigin(request) && request.headers.get('Content-Type')?.split(';')[0].trim() === 'application/json';
}

export default {
  async fetch(request: Request, env: AuthEnvironment & OpenRouterEnvironment): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/health') {
      if (request.method !== 'GET') return methodNotAllowed('GET');
      return json({ status: 'ok', service: 'customer-portal' });
    }

    if (env.DEMO_AUTH_ENABLED !== 'true' || !isLocalRequest(request)) {
      return json({ error: 'Local demo authentication is unavailable' }, 503);
    }

    if (pathname === '/api/auth/sign-in') {
      if (request.method !== 'POST') return methodNotAllowed('POST');
      if (!sameOriginMutation(request)) return json({ error: 'Invalid request origin or content type' }, 403);

      let credentials: unknown;
      try {
        credentials = await request.json();
      } catch {
        return json({ error: 'Invalid request' }, 400);
      }

      if (!credentials || typeof credentials !== 'object' || !('email' in credentials) || !('password' in credentials)) {
        return json({ error: 'Email and password are required' }, 400);
      }

      const result = authenticate(credentials.email, credentials.password, env);
      if (!result) return json({ error: 'Incorrect email or password' }, 401);

      revokeSession(request);
      return json(result.session, 200, {
        'Set-Cookie': sessionCookie(result.token, SESSION_DURATION_MS / 1000),
      });
    }

    if (pathname === '/api/auth/sign-out') {
      if (request.method !== 'POST') return methodNotAllowed('POST');
      if (!sameOriginMutation(request)) return json({ error: 'Invalid request origin or content type' }, 403);
      revokeSession(request);
      return json({ status: 'ok' }, 200, { 'Set-Cookie': sessionCookie() });
    }

    const session = getSession(request);
    if (!session) return json({ error: 'Sign in required' }, 401);

    if (pathname === '/api/auth/session') {
      if (request.method !== 'GET') return methodNotAllowed('GET');
      return json(session);
    }

    if (pathname === '/api/financial-checker/upload') {
      if (request.method === 'GET') {
        return json({ document: getUploadedStatement(session)?.receipt ?? null });
      }
      if (request.method === 'DELETE') {
        if (!sameOriginMutation(request)) return json({ error: 'Invalid request origin or content type' }, 403);
        removeUploadedStatement(session);
        return json({ document: null });
      }
      if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405, { Allow: 'GET, POST, DELETE' });
      // Treat the PDF as the raw body of this single-file endpoint.
      if (!isSameOrigin(request)) {
        return json({ error: 'Invalid request origin' }, 403);
      }
      try {
        return json({ document: await uploadStatement(request, session) }, 201);
      } catch (error) {
        if (error instanceof UploadError) return json({ error: error.message }, error.status);
        return json({ error: 'Unable to receive the document. Please try again.' }, 500);
      }
    }

    if (pathname === '/api/financial-checker/assessment') {
      const upload = getUploadedStatement(session);
      if (request.method === 'GET') return json({ assessment: upload ? getAssessment(upload) : null });
      if (request.method !== 'POST') return methodNotAllowed('GET, POST');
      if (!sameOriginMutation(request)) return json({ error: 'Invalid request origin or content type' }, 403);
      if (!upload) return json({ error: 'Upload a valid statement first.' }, 409);
      let body: { stage?: unknown; documentId?: unknown } | null;
      try { body = await request.json(); } catch { return json({ error: 'Invalid request' }, 400); }
      if (body?.documentId !== upload.receipt.id) return json({ error: 'The uploaded document has changed.' }, 409);
      if (body.stage !== 'extraction' && body.stage !== 'report') return json({ error: 'Invalid assessment stage.' }, 400);
      try {
        const assessment = body.stage === 'extraction' ? await extractStatement(upload, env) : await generateReport(upload, env);
        return json({ assessment });
      } catch (error) {
        if (error instanceof OpenRouterError || error instanceof AssessmentError) {
          const headers: HeadersInit = error instanceof OpenRouterError && error.retryAfter ? { 'Retry-After': error.retryAfter } : {};
          return json({ error: error.message, assessment: getAssessment(upload) }, error.status, headers);
        }
        return json({ error: 'Unable to complete assessment.', assessment: getAssessment(upload) }, 502);
      }
    }

    if (pathname === '/api/openrouter/check') {
      if (request.method !== 'POST') return methodNotAllowed('POST');
      if (!sameOriginMutation(request)) return json({ error: 'Invalid request origin or content type' }, 403);

      let body: { stage?: unknown } | null;
      try {
        body = await request.json();
      } catch {
        return json({ error: 'Invalid request' }, 400);
      }
      if (body?.stage !== 'extraction' && body?.stage !== 'report') {
        return json({ error: 'Stage must be extraction or report' }, 400);
      }

      try {
        return json(await checkModel(env, body.stage));
      } catch (error) {
        if (error instanceof OpenRouterError) {
          return json({ error: error.message }, error.status, error.retryAfter ? { 'Retry-After': error.retryAfter } : {});
        }
        return json({ error: 'OpenRouter check failed' }, 502);
      }
    }

    return json({ error: 'Route not found' }, 404);
  },
};
