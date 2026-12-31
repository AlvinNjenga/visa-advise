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

## Financial Checker upload

Sign in to the portal and open Financial Checker. Select UK Standard Visitor visa, then browse for the fictional PDF or select **Use sample statement** to load the included fixture. Uploads return the document name, size, page count and receipt ID.

The authenticated Worker accepts one PDF per session, up to 20 MiB and 50 pages. It validates the name, content type, bounded body size, PDF signature, end marker, document structure and page count, and rejects encrypted or unreadable PDFs. The file is held in local Worker memory, with replacement and removal supported. Sign-out, session expiry or a Worker restart clears access to the upload. The current AI assessment schema still accepts up to 20 combined extracted page summaries. The upload limit is separate from that assessment constraint. Production malware scanning and durable private storage are later milestones.

Run local upload checks with:

```sh
npm run check:upload
```

The synthetic fixture is `frontend/public/fixtures/synthetic-bank-statement.pdf`. Its three monthly statements contain 26 fictional transactions. The expected balances and transactions for the next extraction milestone are recorded in `fixtures/synthetic-bank-statement.expected.json`. To regenerate both fixture files, run `python3 scripts/generate-synthetic-statement.py` with ReportLab installed.

## Run a financial assessment

With a validated synthetic statement uploaded, click **Run Financial Check**. The protected assessment endpoint coordinates two local, synchronous stages:

1. The Worker sends a small PDF directly, or splits a larger PDF into one-page batches capped at 4 MiB, with at most two requests running at a time for the configured free extraction model with OpenRouter's explicit free `cloudflare-ai` parser. The previously documented `pdf-text` parser is now redirected to that engine. It preserves the extraction prompt and response schema for every batch, validates page references and rebases them to the original PDF before combining the extracted rows. Account and currency must agree across batches. It validates the combined structured JSON, then calculates balances in integer minor units, checks page coverage and running/printed balances, and detects duplicate rows, ambiguous extraction and unusually large non-salary credits relative to the identified salary.
2. Only reconciled extraction proceeds to the configured free report model. The model explains the verified findings, and the portal attaches the authoritative calculated amounts and PDF page references. The report is printable and includes the statement transactions and the actual model names, generation IDs and usage.

An assessment is bound to the current uploaded document and session. Replacing or removing the document clears access to its assessment. If a stage fails or is rate-limited, retry that stage through the interface. Completed extraction batches are retained in the current session so an interrupted extraction can resume from the failed batch. The completed extraction is retained for a report retry, and repeated calls after completion return the existing result without another inference request. An unresolved reconciliation blocks report generation. This is a local prototype with a human review requirement; the findings do not make visa eligibility determinations.

To verify the full synthetic workflow, run:

```sh
npm run check:assessment
```

It compares every extracted transaction and source page against the expected fixture, checks the exact financial totals and review transfer, verifies zero model cost, and exports the successful assessment to `output/synthetic-financial-report.html` and its structured JSON. The output directory is ignored by Git. The fixture test uses only fictional data. D1, R2, background jobs and deployment are later milestones.
