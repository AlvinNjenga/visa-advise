# Visa Advise Me — product roadmap

**Status:** Proposed product strategy, 31 December 2026

## Product vision

Turn interest in a UK visa into an organised, evidence-backed application through a combination of self-service tools and Visa Advise Me's professional application preparation service. The customer portal should give clients one account, one application record and one place to understand their progress, share evidence and work with the team.

Start with the Financial Checker for UK Standard Visitor visa applicants. Extend to Student and Spouse & Partner routes as their own requirements and evidence checks are validated. Each service should contribute to the same application record, so a customer can enter information and upload evidence once and reuse it with permission.

The [Customer Portal implementation plan](CUSTOMER-PORTAL.md) describes the technical foundation and deployment milestones. This roadmap sets the product priorities and customer journey.

## 1. Customer journey

```mermaid
flowchart TD
    A[Marketing: Google, social media, referrals] --> B[Website and visa resources]
    B --> C[Free Visa Readiness Check]
    B --> D[Financial Checker]
    C --> E[Customer portal registration]
    D --> E
    E --> F[Personalised assessment and action plan]
    F --> G[Purchase professional services]
    G --> H[Document collection and verification]
    H --> I[AI Interview where relevant]
    H --> J[Application preparation by our team]
    I --> J
    J --> K[Final review and client approval]
    K --> L[Visa application submission]
    L --> M[Follow-up]
```

| Stage | Customer experience | Business objective |
|---|---|---|
| Discovery | Find relevant route pages, articles and checklists via search, social media, referrals or WhatsApp | Attract applicants with a real need and measure acquisition sources |
| Qualification | Complete a short free readiness questionnaire or enter the Financial Checker directly from relevant content | Capture intent and make the next step relevant |
| Activation | Create an account to save answers, secure evidence and return to the case | Convert interested visitors into identifiable leads |
| First value | Receive a financial report, readiness summary or practical list of information to gather | Demonstrate value and reveal work the team can help with |
| Engagement | Choose a paid assessment, full processing or complex case consultation; staff confirm scope and next steps | Convert qualified leads into customers |
| Preparation | Follow a personalised checklist, upload documents, answer questions and receive staff feedback | Reduce repeated requests and preparation time |
| Review | Staff prepare the application and supporting letters, resolve discrepancies, and obtain the client's approval | Improve consistency and completeness before submission |
| Submission | Follow the official application process and any necessary appointments with the agreed staff support | Complete the service and give the customer clarity about next steps |
| Follow-up | See agreed milestones, receive relevant reminders and record the outcome if the client chooses to share it | Improve the service and encourage referrals |

### Marketing and commercial model

- Give each visa route and each useful tool its own landing page with a clear next action. For example, a visitor visa article about bank statements should lead directly to Financial Checker; a general 'Can I apply?' page should lead to a readiness questionnaire.
- Keep the first questionnaire short and show a useful initial result before inviting the visitor to register to save it. A financial upload requires a signed-in account. Preserve campaign attribution through registration and paid engagement.
- Retain WhatsApp and existing enquiry paths for customers who want personal contact. Staff can invite them to create a portal case and import relevant answers with permission. Use one case identifier to avoid duplicate enquiries or records.
- Offer a free basic readiness summary. Test a standalone paid Financial Checker report, included checks for full-processing clients, or a limited introductory check. Pricing is a commercial decision to validate against conversion, processing cost and service capacity.
- Use existing website offerings as the service ladder: Initial Assessment (KSh 5,000), Full Visa Application Processing (KSh 50,000), and Complex Case Consulting (KSh 70,000+). These are the prices currently displayed in the project, subject to business confirmation. The suggested tool pricing and any credit against full processing are proposals.
- A returning customer sees their outstanding actions, report history, staff messages and the next agreed milestone. Progress reminders should be consent-aware and should stop when the case closes or the customer opts out.

## 2. Prioritised tools

| Order | Product | Combined capabilities | Primary impact | Initial audience |
|---:|---|---|---|---|
| 1 | Financial Checker | Financial evidence processing, calculations, AI explanation | Standalone customer value, early lead conversion, reusable document infrastructure | Customer and staff |
| 2 | Visa Readiness & Onboarding | Conversational intake, structured forms, eligibility and routing | More qualified leads and faster structured onboarding | Customer and staff |
| 3 | Document Hub & Evidence Checker | Personalised checklist, uploads, OCR, evidence extraction and cross-document checks | Time saved on evidence collection and in-house vetting | Customer and staff |
| 4 | AI Video Interviewer | Guided onboarding interviews, mock interviews, evidence-linked follow-up questions and transcripts | Reduce repetitive interviews and help clients prepare for relevant interview situations | Customer and staff |
| 5 | Application Review | Caseworker-style simulation, completeness and consistency review | Focus staff review on missing information and unresolved findings | Staff first |
| 6 | AI Visa Assistant | Context-aware guidance, portal support, FAQs and handoff to staff | Reduce repeat support enquiries and improve completion | Customer |
| 7 | Application Builder | Application form data mapping, draft supporting letters and internal preparation workflow | Staff productivity and eventual B2B licensing | Staff first, B2B later |

Sequence reflects current implementation progress, customer acquisition value, staff effort saved and technical dependencies. Early support can start with a small FAQ and contextual help while a full AI assistant remains a later product milestone.

### 1 — Financial Checker (first release)

- Customer selects the route, enters context, and uploads bank statements and relevant financial evidence.
- Extract transactions and balances; reconcile totals with deterministic calculations; flag missing periods, inconsistent balances, unexplained items and uncertain extractions for clarification.
- Deliver an evidence-linked report, practical follow-up requests, and a path to staff assessment. Reuse confirmed financial data in the Document Hub and Application Review.
- Build from the existing portal prototype and synthetic statement fixture. Complete the extraction-to-report demo first, then durable case storage, secure production access, adviser-reviewed route checks and a limited pilot.

### 2 — Visa Readiness & Onboarding

Combine eligibility checks and client onboarding into a single adaptive questionnaire, with a conversational interface where helpful. Start with basic route, travel purpose, circumstances, dates and previous application history; ask follow-ups only when relevant. Use versioned rules and approved sources to assess whether known requirements appear satisfied, missing or need review. Save structured answers to the case and generate a tailored action plan, including Financial Checker or human consultation when appropriate.

### 3 — Document Hub & Evidence Checker

Combine personalised checklists, document management, document processing and evidence verification in one working area. For each requirement, show which evidence is needed, received, extracted, reviewed or outstanding. Automatically extract reusable facts, compare names, dates, references and relevant amounts across documents, and flag discrepancies with evidence citations. Let clients correct extracted data and staff resolve flagged items. Financial Checker remains a specialised analysis within the same shared document model.

### 4 — AI Video Interviewer

Offer two modes using shared interview infrastructure:

- **Onboarding interview:** an optional guided conversation with an AI video or audio interviewer collects structured facts, asks relevant follow-ups and produces a transcript and editable answers for the portal. Staff receive unresolved questions and may follow up personally.
- **Practice interview:** route-specific mock interviews simulate relevant questioning where interview preparation is useful. Use approved question sets and the customer's confirmed case facts to adapt questions. Give coaching on answer clarity, completeness and consistency, with links to supporting evidence or areas to clarify. Encourage truthful answers in the customer's own words.

Begin with turn-based questions, recorded answers or audio/text fallback, transcript review and structured extraction. Add a real-time video avatar and natural interruption handling after testing latency, cost, accessibility and customer preference. Use synthetic cases in development. Obtain recording consent before capture, disclose AI involvement, allow skip/retry and provide a text alternative. Assess the content of answers against verified case facts and published expectations; facial expressions, voice characteristics and inferred emotional states are unsuitable for determining credibility, eligibility or suitability. Staff retain responsibility for any case-vetting judgment.

### 5 — Application Review

Provide a staff-facing pre-submission review workspace that assembles the application profile, documents, financial findings and interview clarifications. Apply approved rules and grounded caseworker-style questions to identify missing evidence, mismatched answers, timeline gaps and plausible areas of scrutiny. Give staff traceable findings, confidence and a resolution checklist. Use customer-facing action items only after staff review. The release criteria are useful, evidence-backed issue detection and measurable time saved on quality review.

### 6 — AI Visa Assistant

Answer common questions about portal usage, case progress, outstanding documents, service scope and approved visa information. Use retrieval from versioned official sources and the customer's authorised case data, with citations for factual guidance. Escalate personalised or unresolved questions to staff and pass a concise conversation summary. Begin with contextual help and approved FAQs, then broaden to authenticated conversational support as the case model matures.

### 7 — Application Builder (later, staff-first)

During early customer rollout, Visa Advise Me staff prepare application forms and letters using the verified case information and existing workflows. Once the evidence model and review process stabilise, create an internal tool for mapping confirmed facts into route-specific form fields, drafting supporting letters from evidence, preparing editable application packs and maintaining a change history. Staff review drafts and customers confirm critical details before submission. Evaluate any official-system integration separately depending on supported interfaces and permissions.

After internal validation, consider white-label licensing to other immigration service businesses. Explore organisation-level tenant isolation, role-based access, branding, configurable routes and rules, usage billing and audit trails before offering the B2B product. Validate demand before committing to multi-tenant product development.

## 3. Release milestones and dependencies

| Milestone | Deliverables | Success condition |
|---|---|---|
| A. Financial proof of concept | Finish restricted demo with synthetic statement, extraction, reconciliation and report | Correct evidence-linked results against known fixture data |
| B. First commercial journey | Production account and private evidence storage, visitor visa checker, relevant landing pages, basic intake and staff follow-up | First qualified customer moves from marketing to report to staff engagement without re-entering key facts |
| C. Case preparation | Full readiness questionnaire, Document Hub, staff review, case status and action items | Staff and customer complete evidence collection in a shared workspace |
| D. Interview and quality review | AI Video Interviewer pilot, enhanced cross-document checks and staff Application Review | Interviews generate useful verified intake facts or actionable coaching; review finds meaningful evidence gaps |
| E. Support and scale | Context-aware assistant, route expansion and operational refinements | Reduced routine staff effort while maintaining verified response quality |
| F. Internal application automation | Staff Application Builder, editable packs and letter drafts | Measurable reduction in preparation time and rework |
| G. Optional B2B expansion | White-label validation, tenant model and partner pilot | Demonstrated partner demand and a proven internal workflow |

### Shared platform requirements

- Account, application, questionnaire, document, service, report, job and staff-review records described in the [technical implementation plan](CUSTOMER-PORTAL.md). Add case milestones, action items and structured interview records as needed.
- Route-specific versioned rules, evidence requirements, approved question sets and reference sources shared by all tools. Preserve original source references, data provenance, review status and input versions.
- Staff work queue for complex enquiries, uncertain extractions, unresolved discrepancies, interview follow-ups and final case review. Show staff-confirmed recommendations separately from automated findings.
- Private access-controlled storage, evidence reuse with permission, appropriate retention and deletion, reliable processing and auditable service entitlements. For video, store raw recordings only with an agreed purpose and retention period; allow transcript review and correction.
- Release route-specific assessments and advice only within the confirmed service scope and following the applicable adviser and privacy review specified in the technical plan. Measure accuracy with synthetic and authorised representative cases; preserve human review for consequential decisions.

## 4. Measuring impact and deciding what to build next

| Area | Suggested measurements |
|---|---|
| Acquisition | Landing-page-to-readiness or Financial Checker start rate; lead source; cost per qualified lead |
| Activation | Questionnaire completion, account activation and first report completion |
| Commercial | Qualified-lead-to-assessment conversion, assessment-to-full-processing conversion, tool revenue, contribution margin |
| Operations | Staff minutes per case, document requests per case, preparation time, corrections and manual escalations |
| Financial and document quality | Extraction accuracy, reconciliation errors, false-positive findings and evidence-linked report accuracy |
| Interview quality | Completion, transcript corrections, useful follow-ups, coaching satisfaction and cost per session |
| Customer outcomes | Progress through agreed milestones, satisfaction, voluntary outcome feedback and referral activity |

Establish baselines during the pilot. Prioritise subsequent work according to observed customer drop-off, repeat staff effort, quality and contribution margin. Visa approval outcomes have multiple influences; use them as contextual feedback rather than a direct measure of AI accuracy or a promise of approval.

## 5. Open product decisions

- Confirm which readiness features are free and which Financial Checker reports are standalone paid services or included in an assessment package.
- Decide the first production route and approved service boundaries; validate Student and Spouse & Partner route expansion separately.
- Agree staff handoff, response expectations, pricing and payment workflow before opening the first commercial journey.
- Test customer demand for video interviewing and decide whether onboarding or practice interviews should lead the pilot. An audio/text fallback supports accessibility and limits initial implementation cost.
- Validate the business case for a staff Application Builder and any white-label offering after observing actual case preparation work and partner demand.
