# Customer portal — Cloudflare implementation plan

**Status:** Proposal · 30 December 2026

See [PRODUCT-ROADMAP.md](PRODUCT-ROADMAP.md) for product priorities, the customer journey and planned AI services.

## 1. Product and scope

Launch `https://portal.visaadviseme.co.uk` as the shared, account-based platform for Visa Advise Me's AI services. Financial Checker is the first service. The public website links to the portal for registration and sign-in.

Customers can create an account, manage their profile and visa applications, complete service-specific questionnaires, upload and manage evidence, access purchased services, track processing and view or download reports. Documents can be reused across services with the customer's permission.

Start Financial Checker with UK Standard Visitor visa applications as a proposed pilot, subject to confirmation of the route, permitted service scope and evaluation criteria. Extend to other visa routes through versioned, route-specific rules.

## Proof of concept — free-tier first

First deliver a restricted internal demo with fictional customer profiles and synthetic bank statements. Target **$0/month** in new recurring charges. Use Cloudflare Workers Free, D1, R2, Queues and Turnstile within their free allocations. Keep the portal architecture below so the demo can evolve into production.

| Task | Demo implementation |
|---|---|
| Sign-in and dashboard | Free customer identity tier or restricted test accounts, React/Vite and Workers Static Assets. |
| Applications and uploads | D1 and private R2, with basic authenticated ownership checks and small PDF fixtures. |
| PDF extraction | Delegate to OpenRouter PDF parsing, explicitly using the free `pdf-text` engine for text PDFs or `cloudflare-ai` where suitable. Scanned-document accuracy must be tested. |
| AI extraction and categorisation | NVIDIA Nemotron 3.5 Super VL via `nvidia/nemotron-3.5-super-vl:free` for text and scanned statement images. |
| Financial checks | Lightweight TypeScript calculations over verified structured data. |
| Report | Z.ai GLM 5.3 via `z-ai/glm-5.3:free` explains calculated results. Save structured report data and provide a printable view. |

The owner has an existing OpenRouter account with a 1,000 free-model request/day allowance and the published limit of 20 requests/minute. At two successful calls per assessment, the theoretical ceiling is 500 checks/day before retries, other account usage and provider-specific limits. No new AI credits or subscription are budgeted for the demo. Free models can change or be unavailable. [Rate limits](https://openrouter.ai/docs/api_reference/limits) · [Free model router](https://openrouter.ai/docs/guides/routing/routers/free-router) · [PDF inputs](https://openrouter.ai/docs/guides/overview/multimodal/pdfs)

Use a server-side OpenRouter key stored in Worker secrets. Configure free endpoints only, explicitly select a free PDF parser, disable paid plugins and paid fallbacks, and handle rate-limit errors with a retry-later status. Keep files small and avoid heavy PDF processing in Workers Free due to its 10 ms CPU limit per invocation. If encoding or processing exceeds that limit, test browser-side extraction or smaller requests. [Free model billing](https://openrouter.ai/docs/guides/routing/model-variants/free) · [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)

Demo milestones are test sign-in and upload, extraction of a synthetic statement, calculation and report display, and end-to-end testing. Manual retries and a small fixed test corpus are sufficient for initial evaluation. Defer payments, extensive staff tools, multiple route support, production-grade operations and full production privacy review until the concept is validated. Use synthetic data exclusively during this stage, including for third-party model requests.

The production estimates and phases below describe the subsequent customer-facing rollout. Upgrade infrastructure or select paid AI only if measured demo requirements or production usage justify it.

### Selected model pipeline

The two primary models were selected using the authenticated OpenRouter MCP live catalogue on 30 December 2026. Both advertised free inference, structured outputs and approximately one million tokens of context. The owner's account returned a daily limit of 1,000 free requests with 1,000 remaining at the time of the check.

| Stage | Selected model or implementation | Alternatives to test if unavailable or inaccurate |
|---|---|---|
| Document extraction | `nvidia/nemotron-3.5-super-vl:free` (text and visual input) | `particle-ai/particle-1:free`, `google/gemma-4-31b-it:free` |
| Financial calculations and reconciliation | TypeScript | Customer correction or review for unresolved inputs |
| Report interpretation | `z-ai/glm-5.3:free` | `prime-intellect/intellect-4:free` |

Keep these model IDs configurable, use only free endpoints during the demo and recheck availability before use. Validate the extraction and report separately against synthetic statements with known expected results. The catalogue establishes supported capabilities; actual document accuracy and response quality remain to be benchmarked.

### First development milestone — local vertical slice

1. Scaffold an independent `portal/` React/TypeScript/Vite application and Cloudflare Worker with Wrangler local development. Add a simple restricted test account and dashboard with a Financial Checker entry.
2. Configure the server-side OpenAI SDK with the existing OpenRouter account's dedicated API key and the two selected free model IDs. Keep secrets in local Worker configuration.
3. Add a single synthetic bank statement fixture, a simple upload screen, and a Worker endpoint that performs extraction, validates its JSON, calculates financial totals and requests a printable GLM report. Verify this full path and its zero-cost model calls before building more screens.
4. Extend the working slice to persist the application, evidence and report in local D1/R2, then add queued processing and deploy a restricted Cloudflare free-tier preview. Complete production identity, custom domain and remaining pilot milestones as the feature matures.

The first milestone is complete when a test user can upload a fictional statement and view a report with correct, evidence-linked totals. This validates the riskiest AI integration early and gives the dashboard a real service to demonstrate.

### Shared AI client

Use the official `openai` TypeScript SDK in the portal's server-side Worker, with OpenRouter as the API provider and the owner's existing account. Maintain one reusable client for Financial Checker and later services, with a configurable model ID. [OpenRouter SDK compatibility](https://openrouter.ai/docs/guides/features/compatibility)

```typescript
import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: env.OPENROUTER_API_KEY,
  maxRetries: 0,
});

const result = await client.chat.completions.create({
  model: 'nvidia/nemotron-3.5-super-vl:free',
  messages: [{ role: 'user', content: syntheticStatementPrompt }],
});
```

Store the application's dedicated OpenRouter API key as a Worker secret and use local secret configuration for development. Never put the key in client-side code or Git. Pass OpenRouter-specific PDF parsing options through the SDK's documented extension mechanism or a server-side fetch helper if SDK typing or Worker compatibility requires it. Validate response schemas and track actual model IDs and request counts.

For development, connect the OpenRouter MCP server at `https://mcp.openrouter.ai/mcp` in Codex. It provides model discovery, pricing, account usage and test calls. Its OAuth credential is dedicated to Codex and expires within seven days. The deployed portal uses its own server-side API key through the OpenAI SDK. [OpenRouter MCP guide](https://www.openrouter.ai/docs/guides/overview/mcp-server)

## 2. Architecture

```mermaid
flowchart TD
    Website[Public website] --> Portal[Customer portal — React / Vite]
    Portal --> API[Cloudflare Worker — /api]
    API <--> Auth[Managed customer identity]
    API <--> D1[(D1 — application data)]
    API <--> R2[(Private R2 — documents and reports)]
    API --> Queue[Cloudflare Queues]
    Queue --> Processor[Background processing Worker]
    Processor <--> D1
    Processor <--> R2
    Processor --> Extract[PDF extraction / OCR]
    Extract --> Rules[Financial validation engine]
    Rules --> AI[OpenAI SDK — OpenRouter]
    AI --> Report[Report generation]
    Report --> R2
    Report --> D1
```

| Component | Implementation |
|---|---|
| Customer interface | React, TypeScript and Vite, deployed with Cloudflare Workers Static Assets. Reuse brand styling from the existing website. |
| API | Cloudflare Worker using same-origin `/api/*` routes, authenticated sessions and server-side resource ownership checks. |
| Account management | Managed OIDC-compatible customer identity provider, selected after comparing pricing, data processing terms, email verification, recovery and MFA support. |
| Application database | Cloudflare D1 with SQL migrations and indexed user/application relationships. |
| Document storage | Private Cloudflare R2 Standard buckets. Authorised API streaming or short-lived signed transfers, with upload validation and quarantine. |
| Background jobs | Cloudflare Queues and a dedicated consumer Worker with bounded retries, dead-letter queue and job reconciliation. |
| Document reading | Extract embedded PDF text first. Use an approved OCR/vision provider for scanned pages. Prototype within Worker CPU and memory limits, using a container or external processor if needed. |
| Financial calculations | TypeScript validation module with currency-safe arithmetic, approved rules, effective dates and evidence references. |
| AI | Shared OpenAI TypeScript SDK client using OpenRouter, with model selected by accuracy and cost testing. AI Gateway for usage monitoring and limits where compatible with privacy requirements. |
| Protection | Cloudflare Turnstile, rate limits, HTTPS, Worker secrets, private API responses and restricted staff access. |
| Payments | Hosted checkout (proposed Stripe), verified webhooks and D1 service entitlements. Later phase. |
| Hosting and DNS | Cloudflare Workers, custom domain and TLS. GitHub for source control and CI/CD. |

### Deployment

- Add a separate `portal/` application in this repository with independent build and Wrangler configuration. The existing React/Vite marketing site and Sanity editorial pipeline can continue their current deployments while the portal is developed.
- Use separate development, staging and production databases, buckets, queues, identity configurations and secrets. Deploy staging and run tests with synthetic financial documents.
- For a Worker Custom Domain, first verify that `visaadviseme.co.uk` is an active Cloudflare DNS zone. If Hostinger still hosts authoritative DNS, prepare a Cloudflare nameserver migration by copying all existing site, Zoho mail (MX, SPF, DKIM, DMARC) and verification records. Keep domain registration with Hostinger and verify services after cutover. [Cloudflare custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
- Attach `portal.visaadviseme.co.uk`, verify TLS, disable unintended public preview endpoints and add the portal link on the public website. The existing enquiry form is an independent integration described in [CLIENT-FORM-V3.md](CLIENT-FORM-V3.md).

## 3. Shared data model and access

| Entity | Purpose |
|---|---|
| Users / profiles | Stable identity-provider subject, customer details and preferences. |
| Applications | Owner, visa route, dates, questionnaire version, answers and status. |
| Documents | Owner, application association, R2 key, type, size, checksum and processing status. |
| Services / entitlements | Available modules, service access and purchase status. |
| Service jobs | Application, service, input revision, processing steps, attempts and cost usage. |
| Reports | Job, report version, rules/model versions, structured findings and private R2 report key. |
| Payments / audit events | Payment reference, state changes and access history without sensitive content in logs. |

All customer queries and object access must be scoped to the authenticated owner. Support explicit staff permissions and audit access. Future AI services reuse these entities, with individual questionnaires, processing modules and output formats.

## 4. Financial Checker

### Customer workflow

1. Select visa route and enter financial circumstances, relevant dates, currency, trip budget, employment or sponsorship details and other required answers.
2. Upload bank statements and relevant income/sponsorship evidence. Start with PDF and common image formats and publish document/page limits.
3. Queue document extraction. Capture account identifiers in masked form, transaction dates and amounts, balances, currency and source page references.
4. Present extracted data for customer confirmation or correction when ambiguous. Detect duplicates, gaps in statement periods, inconsistent balances and unreadable pages.
5. Calculate verified financial summaries and evaluate applicable approved route rules. Preserve original currencies and record any exchange-rate source and date.
6. Generate an evidence-linked report containing financial summary, relevant discrepancies, missing evidence, uncertainties and review items. Show processing and report status in the portal.
7. Let the customer download the report and request a fresh assessment after changing inputs. Retain report versions tied to their input snapshots.

### Processing design

- Treat uploaded text as untrusted data. Validate AI extraction against a strict schema and reconcile transaction totals with reported balances. Flag uncertain values for correction before applying checks.
- Perform balances, dates, totals and route-specific assessments in deterministic code. Avoid broad universal balance thresholds. Route rules must be drawn from current official guidance and reviewed by a suitably authorised adviser. Record rule sources and effective dates.
- Provide AI with the minimum verified information required to explain findings. Validate report claims against rule outputs and document references. Route unresolved or personalised advice questions to authorised review.
- Use job IDs and input versions so retries or repeated queue delivery cannot create duplicate reports or charges. Record pending jobs before enqueueing and reconcile missed submissions. Expose draft, queued, processing, needs information, completed and failed statuses.
- Benchmark against synthetic and explicitly authorised representative statements, including different Kenyan and UK bank layouts, multiple currencies, scanned documents and incomplete statements. Measure extraction accuracy, reconciliation errors, processing cost and time before opening the service to customers.

### Privacy and release controls

- Encrypt transport, use private storage, restrict file types and sizes, validate file signatures, scan uploads for malware and reject unsafe or unsupported files before processing. Keep financial data out of public caches, URLs, analytics, logs and transactional email.
- Review data-processing terms, AI model retention/training controls and UK/Kenya data handling and transfer requirements before production. Disable prompt/response logging and AI caching for personal data. Complete a data protection impact assessment and approve retention, deletion and export processes covering D1, R2, derived reports and backups. [ICO AI and personal data guidance](https://ico.org.uk/media/for-organisations/documents/4022261/how-to-use-ai-and-personal-data.pdf)
- Confirm IAA authorisation and the permitted scope of automated assessments, report wording and human adviser review before release. Reports must communicate evidence limitations and avoid guarantees of visa approval. [IAA immigration assistance practice note](https://assets.publishing.service.gov.uk/media/688886abbe2291b14d11b03b/IAA_Immigration_Assistance_practice_note_July_2025.pdf)

## 5. Implementation phases

| Phase | Work | Indicative effort | Completion criteria |
|---|---|---:|---|
| 1. Portal foundation | React dashboard, identity provider, sessions, D1 schema, environments and CI/CD | 5–7 days | Customers can register, sign in and see their own dashboard. |
| 2. Application and evidence | Saved questionnaires, private uploads, document management, account data rights and ownership checks | 5–8 days | Customers can save and resume an application and securely manage evidence. |
| 3. Financial Checker engine | Queues, PDF/OCR extraction, data correction, deterministic financial checks and route-specific rule configuration | 8–12 days | Representative statements reconcile and failures are recoverable. |
| 4. AI reports and pilot | Report generation, downloads, test corpus, privacy review, monitoring, failure handling and custom domain | 5–8 days | Pilot users can complete an end-to-end assessment and review its report. |
| 5. Commercial access | Pricing, hosted checkout, verified webhooks, entitlements, quotas and refund handling | 3–5 days | A paid order grants the intended service exactly once. |
| 6. Staff and expansion | Staff dashboard, review queue, audit history and onboarding additional AI service modules | 5–8 days | Authorised staff can manage support and review cases, and new services reuse portal infrastructure. |

Indicative total for a single developer is 23–35 working days for the pilot (phases 1–4) and 31–48 days for phases 1–6. Product decisions, adviser review, provider onboarding and document testing may extend the elapsed calendar time. A limited staff review mechanism must be available during the pilot if required by the approved service scope.

## 6. Estimated costs

### Cloudflare infrastructure

Official published pricing checked on 30 December 2026. Amounts are in USD per month unless stated otherwise. Allowances are account-wide, and estimates assume no competing workloads use them.

| Service | Published allowance and rate | Expected initial monthly cost |
|---|---|---:|
| Workers and Static Assets | Paid plan $5 minimum, including 10m dynamic requests and 30m CPU milliseconds. Excess requests $0.30/million; excess CPU $0.02/million ms. Direct static asset requests are free. [Pricing](https://developers.cloudflare.com/workers/platform/pricing/) | $5 |
| D1 | Paid-plan allowance of 5 GB, 25bn rows read and 50m rows written. Overages $0.75/GB, $0.001/million reads and $1/million writes. [Pricing](https://developers.cloudflare.com/d1/platform/pricing/) | $0 |
| R2 Standard | Includes 10 GB-month, 1m write-class and 10m read-class operations. Budget $0.0185/GB-month above allowance for new 2027 subscriptions; operations $4.50/million and $0.36/million respectively. Direct R2 egress is free. [Pricing](https://developers.cloudflare.com/r2/pricing/) | $0–$2 |
| Queues | 1m operations included on Paid; excess $0.40/million. A typical delivery uses three operations. [Pricing](https://developers.cloudflare.com/queues/platform/pricing/) | $0 |
| Turnstile | Free plan suitable for typical production use. [Pricing](https://developers.cloudflare.com/turnstile/plans/) | $0 |
| AI Gateway | Core analytics and rate limits free; additional logging, inference and some billing features can carry charges. [Pricing](https://developers.cloudflare.com/ai-gateway/reference/pricing/) | $0 for core features |
| Workers AI | Daily allocation of 10,000 Neurons. Paid usage above that allocation costs $0.011/1,000 Neurons. Model choice and input size determine consumption. [Pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) | Usage-based |

Begin the proof of concept on Workers Free to target $0/month. Consider the $5 paid plan when measured CPU or traffic requires additional headroom in a customer-facing rollout. Existing R2 subscribers have the published transition period for the 2027 storage price change. [R2 price change](https://developers.cloudflare.com/changelog/post/2026-12-08-r2-pricing-update/)

### Variable services and working budget

These are planning allowances, pending provider selection and real document benchmarking.

| Item | Budget assumption |
|---|---:|
| Customer identity and transactional email | $0–$25/month combined for early usage |
| OCR and AI inference | $0.20–$1 per completed check, including a retry allowance |
| Payments | Provider transaction fees per successful payment, based on merchant country, currency and card mix |
| Domain | Use the existing paid domain and include its existing renewal in the business budget |

Assume 10 MB of documents and derived reports per assessment; example storage volume represents average retained data, with three months of completed assessments retained in aggregate for modelling. Actual retention will follow the approved policy. Assume dynamic requests, CPU, database and queue operations remain within paid allowances. AI/OCR cost includes either Workers AI or external provider usage, and excludes any separate dedicated processing/container tier if needed.

| Completed checks per month | Assumed R2 volume | Cloudflare base incl. R2 | Estimated AI/OCR | Total incl. identity/email |
|---:|---:|---:|---:|---:|
| 25 (pilot) | 0.75 GB | $5.00 | $5–$25 | $10–$55 |
| 100 (early launch) | 3 GB | $5.00 | $20–$100 | $25–$130 |
| 500 (growth) | 15 GB | $5.09 | $100–$500 | $105–$530 |
| 1,000 (higher usage) | 30 GB | $5.37 | $200–$1,000 | $205–$1,030 |

At an illustrative conversion of $1 = £0.80, the early launch budget is approximately **£20–£104/month**. Exchange rates, VAT, payment fees, additional provider minimums, heavy OCR/compute, commercial support and staff review are excluded. The cost per check must be measured before setting customer prices. Set per-account upload/page limits, bounded AI retries, daily usage limits, budget alerts and an application-level spend control before launch.

### One-off implementation budget

| Scope | Effort | Example at £300–£500 per developer day |
|---|---:|---:|
| Pilot (phases 1–4) | 23–35 days | £6,900–£17,500 |
| Full plan (phases 1–6) | 31–48 days | £9,300–£24,000 |

These figures illustrate contracted development labour. In-house or AI-assisted implementation will have a different cash cost. External adviser review, privacy/legal review and ongoing maintenance are separate.

## 7. Decisions during implementation

- Confirm the initial visa route and assessment scope, questionnaire, sample documents and approved financial checks.
- Select identity, email and extraction/AI providers after validating data processing terms, accuracy and cost per check.
- Agree file limits, customer prices, service entitlements, retention and staff review requirements.
- Verify DNS ownership, existing Zoho mail records and merchant payment availability before production cutover.
