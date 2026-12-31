# Customer portal — local prototype

See [CUSTOMER-PORTAL.md](../CUSTOMER-PORTAL.md) for the implementation plan.

## Run locally

Requires Node.js 22.12+ and npm.

From this directory:

```sh
npm ci
cp -n backend/.dev.vars.example backend/.dev.vars
npm run dev
```

Open http://127.0.0.1:5173. Vite proxies same-origin `/api/*` requests to the local Cloudflare Worker at http://127.0.0.1:8787. The dashboard connection indicator checks the live Worker.

## Local demo sign-in

Use the fictional account configured in `backend/.dev.vars`:

- Email: `demo@example.test`
- Password: `PortalDemo2026!`

The Worker validates the credentials and sets a Secure, HTTP-only, SameSite=Strict session cookie. Sessions expire after one hour and are held in local Worker memory. Sign-out revokes the session immediately; restarting the Worker also clears sessions. The demo authentication is enabled only by local configuration and loopback requests.

All portal pages require a valid session. The Worker requires a session for API routes except the health and sign-in/sign-out endpoints. The sign-in screen and backend health endpoint are publicly accessible on the local machine.

## Verification

```sh
curl http://127.0.0.1:8787/api/health
curl http://127.0.0.1:5173/api/health
curl -i http://127.0.0.1:5173/api/auth/session
npm run build
```

The health endpoint returns `{"status":"ok","service":"customer-portal"}`. The unauthenticated session endpoint returns HTTP 401. In the browser, navigate directly to a protected page, sign in, then sign out and verify that revisiting the page redirects to sign-in.

## OpenRouter integration

The Worker uses the official OpenAI TypeScript SDK with OpenRouter's API. Configure the dedicated key from [OpenRouter API keys](https://openrouter.ai/settings/keys) in the ignored local file `backend/.dev.vars`:

```dotenv
OPENROUTER_API_KEY=your-dedicated-key
OPENROUTER_EXTRACTION_MODEL=nvidia/nemotron-3.5-super-vl:free
OPENROUTER_REPORT_MODEL=z-ai/glm-5.3:free
```

The model overrides are optional. The defaults use the same IDs specified in the portal plan. Restart Wrangler after changing local secrets.

With both development servers running, test each model using a fixed synthetic JSON prompt:

```sh
npm run check:openrouter
npm run check:openrouter -- extraction
npm run check:openrouter -- report
```

The smoke test signs in to the demo account, checks that unauthenticated requests are denied, calls the protected `POST /api/openrouter/check` endpoint for each requested stage, and signs out. Each successful result includes the actual model ID, generation ID, token counts and confirmed zero cost. The Worker rejects paid model IDs, caps provider pricing at zero, disables provider fallbacks and optional processing plugins for the text-only check, and performs no automatic retries.

A missing key returns HTTP 503; rate limits return HTTP 429 with a retry-later response. The checks send synthetic content only. Document uploads, PDF extraction, financial calculations, reports, managed identity, storage and deployment are later steps.
