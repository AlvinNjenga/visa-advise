# Client form V3 — confirmed submissions on the website

Proposal only. [V2](CLIENT-FORM-V2.md) posts to Zoho’s HTML endpoint and takes the visitor to Zoho’s confirmation page. V3 keeps the eight fields, initial assessment, review and edit steps, and optional email draft. Visitors stay on the website.

## When to show success

The browser sends JSON to a Cloudflare Worker. The Worker validates the request and calls the [Zoho Forms Records API](https://www.zoho.com/forms/help/restapi/v1/records/). Require HTTP 201, status success, code SUCCESS and a nonempty data.id from Zoho. Only then return a confirmed result and show “Thank you. We’ve received your assessment enquiry.” Move focus to the message and clear the answers.

Email is a separate check. Verify whether API-created entries trigger the New Record notification to info@visaadviseme.co.uk with all answers. Keep Zoho’s default sender. If email fails, keep the entry, alert the operator and check All Entries. Never submit the enquiry again to retry an email.

## Setup

1. Use the form owner's EU Zoho account to register an OAuth client and authorise ZohoForms.api.records.CREATE. Obtain the numeric form ID and field API names from form details during setup. Keep any metadata permissions separate from the runtime token. Confirm access with a test form before touching production.
2. Create a Worker with separate test and production configurations. Store the OAuth client secret, refresh token and Turnstile secret in Worker secrets. Keep credentials out of Git, logs, the browser and VITE variables. Use the EU accounts endpoint for refresh, cache access tokens until shortly before expiry and restrict requests to the verified EU API host and configured form ID.
3. Use a test Worker URL for development. For production, attach a dedicated API hostname such as api.visaadviseme.co.uk. Check [Cloudflare routing requirements](https://developers.cloudflare.com/workers/configuration/routing/) before DNS changes. Preserve Hostinger registration, website records and all Zoho mail records. Review [GitHub Pages commercial hosting restrictions](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) before rollout. The frontend can call the Worker across origins.
4. Expose POST /assessment and OPTIONS. Allow only the actual site origin in production. Limit body size, rate-limit requests, validate Turnstile server-side and check all required fields, lengths, dates and allowed choices. Map name, email, phone, application type, travel date, purpose, circumstances and message into Zoho’s data object. Use ISO dates and arrays for checkboxes. Verify against the API schema independently of the HTML export.
5. After cutover, check whether the old public submission route can be restricted without affecting API access. Otherwise it may bypass Worker checks. Review privacy notice, retention and staff access before launch.

## Failures and duplicates

- Generate a random request ID per reviewed submission. Lock the submit button while sending. Use a Durable Object keyed by that ID to reserve the attempt atomically and remember pending or confirmed status for 24 hours. Store no answers there. Repeat requests for a confirmed ID return the previous acknowledgement.
- Return field errors for validation failures. Keep answers editable. On rate limits or service failures offer the email fallback. Avoid logging form bodies, tokens or raw upstream errors.
- A timeout after sending could mean Zoho saved the entry. Keep that ID pending, show “We couldn’t confirm receipt” and avoid automatic retries. Reconcile against All Entries before retrying. For automated reconciliation, evaluate a unique reference field and tightly scoped read access separately.

## Release checklist

- Test valid and invalid entries, blank optional fields, multiple flags, double clicks, expired tokens, quota exhaustion, timeouts after acceptance, spoofed origins and mobile accessibility. Match an authorised test to exactly one Zoho entry and separately confirm inbox delivery.
- Start with a preview build. Enable V3 with a public Worker URL build setting only after checks pass. Roll back by removing the setting and rebuilding V2 with its HTML endpoint enabled. Monitor outcomes and quotas without client details.
- Target £0 incremental cost. Check [Worker allowances](https://developers.cloudflare.com/workers/platform/pricing/), [Zoho API credits](https://www.zoho.com/forms/help/restapi/v1/apilimits/) and [Forms Free limits](https://help.zoho.com/portal/en/kb/forms/faqs-frequently-asked-questions/general/articles/what-are-the-benefits-that-i-can-enjoy-in-free-plan) before deployment. The 500 monthly form submissions and 500 API credits per 24 hours are separate limits.
